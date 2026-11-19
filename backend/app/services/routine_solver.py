"""
CP-SAT (Google OR-Tools) based routine generator.

Workflow
--------
1. READ existing ClassRoutineEntry rows for target classes → treat as immutable.
2. For each (class, subject, teacher) triple from the canvas, compute
   remaining_load = canvas_load − already-placed periods.  Skip if ≤ 0.
3. Decompose remaining load into priority-ordered block plans
   (see "Block decomposition rules" below).
4. Build a CP-SAT model whose variables decide which plan is used and
   where each block lands.
5. Solve, then INSERT only the new entries (no deletions).

Block decomposition rules
  even load (2, 4, 6, …)  → [2, 2, …]              ALWAYS pairs only
  odd  load (5, 7, 9, …)  → [2, …, 2, 1] first      (e.g. 5 → 2+2+1)
                            [3, 2, …, 2] fallback   (e.g. 5 → 3+2)
  load 3                  → [2, 1] first, [3] fallback
  load 1                  → [1]

Hard constraints
  H1  The chosen plan's blocks are each placed exactly once.
  H2  No two blocks share a (class, day, period) slot.
  H3  No two blocks share a (teacher, day, period) slot.
  H4  Immutable slots (existing entries) are pre-pruned from the domain.
  H5  Same (class, subject, teacher) → at most one block per day.
  H6  Break rule: no class day may have 6 consecutive filled slots —
      every window of 6 consecutive periods holds at most 5 filled
      slots. Existing class-time entries count toward the window's
      budget; BREAK markers (group='BREAK') occupy the slot for
      placement but do not count as filled. Days whose existing
      entries already saturate a window simply forbid new blocks from
      touching it; if a day is too full the remaining load is
      reported as unplaced, never violating the rule.

Soft objectives (maximise)
  S1  Consecutive-pair bonus – reward block_size=2 placements.
  S2  Day-spread – penalise >2 blocks of the same subject on the same day.
  S3  Fallback-plan penalty – prefer the primary decomposition when possible.
"""

from __future__ import annotations

import logging
from collections import defaultdict
from typing import Dict, List, Set, Tuple

from ortools.sat.python import cp_model
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models import models

logger = logging.getLogger(__name__)

# ── objective weights & soft-limit constants ────────────────────────────
BREAK_RULE_WINDOW          = 6   # hard: any run of this many consecutive slots
BREAK_RULE_MAX_FILLED      = 5   # hard: …may hold at most this many filled (1 free = break)
# Existing rows that count as a "filled" slot for the break rule.
# BREAK markers (group='BREAK', subject_id NULL) are breaks, not class time —
# they occupy the slot for placement purposes but do NOT count toward a run.
# LC markers are ignored entirely for the rule (per user decision: "completely
# ignore LC") — they also only occupy the slot for placement purposes.
COUNT_LC_AS_FILLED         = False
MAX_PERIODS_PER_CLASS_DAY   = 6   # soft limit: penalise > this per class per day
MAX_PERIODS_PER_TEACHER_DAY = 5   # soft limit: penalise > this per teacher per day
SUBJECT_SPREAD_THRESHOLD    = 2   # allow up to 2 blocks/subject/day before penalty
WEIGHT_SUBJECT_SPREAD  = 5
WEIGHT_CLASS_BALANCE   = 4
WEIGHT_TEACHER_BALANCE = 6
WEIGHT_TIME_PREFERENCE = 1        # multiplied by period_number, so kept small
WEIGHT_CONSEC_REWARD   = 4
WEIGHT_UNPLACED        = 500      # strongly prefer placing every triple's full load
WEIGHT_FALLBACK_PLAN   = 50       # prefer the primary block decomposition

# ── helpers ─────────────────────────────────────────────────────────────

def _plan_candidates(load: int, school: bool = False) -> List[List[int]]:
    """Priority-ordered block decompositions for one teacher's load.

    school      → every period a single-slot block
    even load   → [[2, 2, …]]                      (pairs only, strictly)
    odd load    → [[2, …, 2, 1], [3, 2, …, 2]]     (2+2+1 first, 3+2 fallback)
    """
    n = int(load)
    if n <= 0:
        return []
    if school:
        return [[1] * n]
    if n % 2 == 0:
        return [[2] * (n // 2)]
    plans = [[2] * (n // 2) + [1]]
    if n >= 3:
        plans.append([3] + [2] * ((n - 3) // 2))
    return plans


# ── main solver ─────────────────────────────────────────────────────────

class CPSATRoutineSolver:

    @staticmethod
    def solve(db: Session, assignments: list) -> dict:
        """
        Drop-in replacement for ``RoutineGeneratorService.generate``.
        Same input shape, same response shape.
        """
        # Determine block strategy based on institution type
        from app.services.crud import get_institution_type
        school_mode = get_institution_type(db) == "school"

        # ── 1. load days & periods ──────────────────────────────────────
        days = (
            db.query(models.Day)
            .filter(models.Day.is_working_day == True)
            .order_by(models.Day.day_number)
            .all()
        )
        if not days:
            return {
                "placed": 0,
                "unplaced": [],
                "class_results": [],
                "error": "No working days configured",
            }

        day_ids = [d.id for d in days]

        all_periods_db = (
            db.query(models.Period)
            .filter(
                models.Period.is_teaching_period == True,
                models.Period.is_active == True,
            )
            .order_by(models.Period.period_number)
            .all()
        )
        # Include every period in the map so existing immutable entries are
        # respected even if a period is non-teaching or inactive.
        period_number_map: Dict[int, int] = {
            p.id: p.period_number
            for p in db.query(models.Period).all()
        }

        # ── 2. read ALL existing entries → immutable busy maps ──────────
        all_existing: list = db.query(models.ClassRoutineEntry).all()

        # class_busy[cid]     = set of (day_id, period_num) — ALL existing
        #                      entries (incl. BREAK/LC markers): new blocks
        #                      may not be placed there.
        # class_filled_busy[cid] = subset that counts as class time for the
        #                      break rule (BREAK markers excluded).
        # teacher_busy[tid]  = set of (day_id, period_num)
        class_busy: Dict[int, Set[Tuple[int, int]]] = defaultdict(set)
        class_filled_busy: Dict[int, Set[Tuple[int, int]]] = defaultdict(set)
        teacher_busy: Dict[int, Set[Tuple[int, int]]] = defaultdict(set)

        def _counts_as_filled(entry) -> bool:
            if entry.group == 'BREAK':
                return False
            if entry.group == 'LC':
                return COUNT_LC_AS_FILLED
            return True

        # existing_counts[(class_id, subject_id, teacher_id)] = # of periods
        existing_counts: Dict[Tuple[int, int, int], int] = defaultdict(int)

        target_class_ids = {ca["class_id"] for ca in assignments}

        for entry in all_existing:
            pn = period_number_map.get(entry.period_id)
            if pn is None:
                continue
            span = entry.num_periods or 1
            for offset in range(span):
                slot = (entry.day_id, pn + offset)
                class_busy[entry.class_id].add(slot)
                if _counts_as_filled(entry):
                    class_filled_busy[entry.class_id].add(slot)
                for tid in (
                    entry.lead_teacher_id,
                    entry.assist_teacher_1_id,
                    entry.assist_teacher_2_id,
                    entry.assist_teacher_3_id,
                ):
                    if tid:
                        teacher_busy[tid].add(slot)

            # count already-placed theory for target classes
            if entry.class_id in target_class_ids and not entry.is_lab:
                existing_counts[
                    (entry.class_id, entry.subject_id, entry.lead_teacher_id)
                ] += (entry.num_periods or 1)

        # ── 3. build blocks to place (remaining load only) ─────────────
        #  block = {idx, class_id, subject_id, teacher_id, size}
        #  triple = one (class, subject, teacher) load → priority plans,
        #           each plan a list of block indices
        blocks: List[dict] = []
        triples: List[dict] = []
        warnings = []

        # cache: class → shift periods info
        _shift_cache: dict = {}

        # Resolve default shift once for classes that have no shift_id assigned
        _default_shift = (
            db.query(models.Shift)
            .filter(models.Shift.is_default == True, models.Shift.is_active == True)
            .first()
        )

        def _teaching_periods_for_shift(shift_id: int):
            """Return active teaching periods that strictly fit inside shift bounds."""
            shift_obj = (
                db.query(models.Shift)
                .filter(models.Shift.id == shift_id, models.Shift.is_active == True)
                .first()
            )
            if not shift_obj:
                return []
            return (
                db.query(models.Period)
                .filter(
                    models.Period.shift_id == shift_id,
                    models.Period.is_teaching_period == True,
                    models.Period.is_active == True,
                    models.Period.start_time >= shift_obj.start_time,
                    models.Period.end_time <= shift_obj.end_time,
                )
                .order_by(models.Period.period_number)
                .all()
            )

        def _class_periods(cls_obj):
            """Return (pnums_list, pid_by_pnum_dict, adj_pairs_list) for a class."""
            key = cls_obj.shift_id or 0
            if key not in _shift_cache:
                if cls_obj.shift_id:
                    sp = _teaching_periods_for_shift(cls_obj.shift_id)
                elif _default_shift:
                    sp = _teaching_periods_for_shift(_default_shift.id)
                else:
                    # No assigned shift and no default shift -> no valid domain.
                    sp = []
                pnums = [p.period_number for p in sp]
                pid_by_pnum = {p.period_number: p.id for p in sp}
                adj = [
                    (pnums[i], pnums[i + 1])
                    for i in range(len(pnums) - 1)
                    if pnums[i + 1] == pnums[i] + 1
                ]
                _shift_cache[key] = (pnums, pid_by_pnum, adj)
            return _shift_cache[key]

        # map class_id → Class ORM object (we'll need shift_id later)
        # Bulk-load all target classes in one query instead of N queries
        class_objs: Dict[int, models.Class] = {
            c.id: c for c in db.query(models.Class).filter(
                models.Class.id.in_(target_class_ids)
            ).all()
        }
        seen_pairs: Dict[int, set] = defaultdict(set)  # per-class dedup

        for ca in assignments:
            cid = ca["class_id"]
            cls_obj = class_objs.get(cid)
            if cls_obj is None:
                warnings.append({"class_id": cid, "reason": "Class not found in database"})
                continue

            for subj in ca.get("subjects", []):
                sid = subj["subject_id"]
                for tl in subj.get("teachers", []):
                    tid = tl["teacher_id"]
                    pair = (sid, tid)
                    if pair in seen_pairs[cid]:
                        continue
                    seen_pairs[cid].add(pair)

                    canvas_load = max(0, int(tl.get("load", 0) or 0))
                    already = existing_counts.get((cid, sid, tid), 0)
                    remaining = canvas_load - already

                    if remaining < 0:
                        warnings.append(
                            {
                                "class_id": cid,
                                "subject_id": sid,
                                "teacher_id": tid,
                                "canvas_load": canvas_load,
                                "already_placed": already,
                                "reason": (
                                    f"Already placed {already} periods "
                                    f"(canvas says {canvas_load}). Skipped."
                                ),
                            }
                        )
                        continue
                    if remaining == 0:
                        continue

                    plan_block_ids: List[List[int]] = []
                    for sizes in _plan_candidates(remaining, school=school_mode):
                        ids: List[int] = []
                        for bsize in sizes:
                            bidx = len(blocks)
                            blocks.append(
                                {
                                    "idx": bidx,
                                    "class_id": cid,
                                    "subject_id": sid,
                                    "teacher_id": tid,
                                    "size": bsize,
                                }
                            )
                            ids.append(bidx)
                        plan_block_ids.append(ids)

                    triples.append(
                        {
                            "class_id": cid,
                            "subject_id": sid,
                            "teacher_id": tid,
                            "remaining": remaining,
                            "plans": plan_block_ids,
                        }
                    )

        if not blocks:
            return {
                "placed": 0,
                "unplaced": [],
                "class_results": [],
                "warnings": warnings or None,
                "info": "Nothing to place — all loads already satisfied.",
            }

        # ── 4. build CP-SAT model ──────────────────────────────────────
        model = cp_model.CpModel()

        # x[block_idx, day_id, start_period_num] = BoolVar
        x: Dict[Tuple[int, int, int], cp_model.IntVar] = {}

        # For each block, collect its valid start positions
        block_vars: Dict[int, list] = defaultdict(list)  # block_idx → [(var, day_id, pn)]

        for b in blocks:
            cid = b["class_id"]
            tid = b["teacher_id"]
            bsize = b["size"]
            bidx = b["idx"]
            cls_obj = class_objs[cid]
            pnums, pid_by_pnum, adj_pairs = _class_periods(cls_obj)

            if bsize == 1:
                starts = [(pn,) for pn in pnums]
            elif bsize == 2:
                starts = adj_pairs  # (pn1, pn2)
            else:  # size 3 → three consecutive period numbers
                starts = [
                    (pnums[i],)
                    for i in range(len(pnums) - 2)
                    if pnums[i + 1] == pnums[i] + 1 and pnums[i + 2] == pnums[i] + 2
                ]

            for did in day_ids:
                for start_tuple in starts:
                    pn_start = start_tuple[0]
                    # check every period in the block is free (in immutable maps)
                    occupied = False
                    for off in range(bsize):
                        slot = (did, pn_start + off)
                        if slot in class_busy[cid] or slot in teacher_busy[tid]:
                            occupied = True
                            break
                    if occupied:
                        continue
                    # also ensure all periods exist in pid_by_pnum
                    if any((pn_start + off) not in pid_by_pnum for off in range(bsize)):
                        continue

                    var = model.new_bool_var(f"x_{bidx}_{did}_{pn_start}")
                    key = (bidx, did, pn_start)
                    x[key] = var
                    block_vars[bidx].append((var, did, pn_start))

        # ── 4b. plan selectors (primary decomposition preferred) ───────
        penalty_terms: list = []
        triple_plans: Dict[int, List[dict]] = defaultdict(list)
        unplaced: list = []

        for t_idx, t in enumerate(triples):
            feasible = [
                p_idx
                for p_idx, bidxs in enumerate(t["plans"])
                if all(block_vars.get(bidx) for bidx in bidxs)
            ]

            if not feasible:
                for bidx in t["plans"][0]:
                    b = blocks[bidx]
                    unplaced.append(
                        {
                            "class_id": b["class_id"],
                            "subject_id": b["subject_id"],
                            "teacher_id": b["teacher_id"],
                            "block_size": b["size"],
                            "reason": "No valid slot exists (timetable full or teacher unavailable)",
                        }
                    )
                continue

            sels = []
            for p_idx in feasible:
                sel = model.new_bool_var(f"sel_{t_idx}_{p_idx}")
                sels.append(sel)
                triple_plans[t_idx].append(
                    {"p_idx": p_idx, "sel": sel, "blocks": t["plans"][p_idx]}
                )

            # at most one decomposition for this triple
            model.add(sum(sels) <= 1)
            # strong incentive to place the full load of this triple
            penalty_terms.append(WEIGHT_UNPLACED * (1 - sum(sels)))
            # prefer the primary decomposition over fallbacks
            for p_idx, sel in zip(feasible, sels):
                if p_idx > 0:
                    penalty_terms.append(WEIGHT_FALLBACK_PLAN * sel)

        # H1 – the chosen plan's blocks are each placed exactly once
        for tp_list in triple_plans.values():
            for tp in tp_list:
                for bidx in tp["blocks"]:
                    model.add(sum(v for v, _, _ in block_vars[bidx]) == tp["sel"])

        # helper to iterate blocks covering a specific (entity_id, day, period)
        # Pre-index: for each (class_id, day_id, pn) → list of BoolVars that cover it
        class_slot_vars: Dict[Tuple[int, int, int], list] = defaultdict(list)
        teacher_slot_vars: Dict[Tuple[int, int, int], list] = defaultdict(list)
        # for day-spread: (class_id, subject_id, day_id) → list of BoolVars
        subj_day_vars: Dict[Tuple[int, int, int], list] = defaultdict(list)
        # H5: (class_id, subject_id, teacher_id, day_id) → list of BoolVars
        subj_teacher_day_vars: Dict[Tuple[int, int, int, int], list] = defaultdict(list)

        for b in blocks:
            bidx = b["idx"]
            if not block_vars.get(bidx):
                continue
            cid = b["class_id"]
            tid = b["teacher_id"]
            sid = b["subject_id"]
            bsize = b["size"]
            for var, did, pn_start in block_vars[bidx]:
                for off in range(bsize):
                    pn = pn_start + off
                    class_slot_vars[(cid, did, pn)].append(var)
                    teacher_slot_vars[(tid, did, pn)].append(var)
                subj_day_vars[(cid, sid, did)].append(var)
                subj_teacher_day_vars[(cid, sid, tid, did)].append(var)

        # H2 – no class overlap (at most 1 new block per class-slot)
        for key, var_list in class_slot_vars.items():
            if len(var_list) > 1:
                model.add(sum(var_list) <= 1)

        # H3 – no teacher overlap (at most 1 new block per teacher-slot)
        for key, var_list in teacher_slot_vars.items():
            if len(var_list) > 1:
                model.add(sum(var_list) <= 1)

        # H5 – same teacher, same subject, same class → max one block per day
        for key, var_list in subj_teacher_day_vars.items():
            if len(var_list) > 1:
                model.add(sum(var_list) <= 1)

        # H6 – break rule: no class day may have 6 consecutive filled slots.
        # Every window of 6 consecutive period numbers may hold at most
        # BREAK_RULE_MAX_FILLED filled slots. Existing class-time entries
        # count toward the window's budget (BREAK markers don't); new blocks
        # may only use what is left. A window already saturated by existing
        # entries therefore forbids any new block from touching it — the
        # generator never "fixes" existing days, it just never makes a run
        # worse.
        for cls in class_objs.values():
            cid = cls.id
            pnums, _, _ = _class_periods(cls)
            if not pnums:
                continue
            pnum_set = set(pnums)
            pmin, pmax = min(pnums), max(pnums)
            busy = class_filled_busy.get(cid, set())
            for did in day_ids:
                for p_start in range(pmin, pmax - BREAK_RULE_WINDOW + 2):
                    window = range(p_start, p_start + BREAK_RULE_WINDOW)
                    if any(pn not in pnum_set for pn in window):
                        continue  # window must lie inside the day's grid
                    immutable_w = sum(1 for pn in window if (did, pn) in busy)
                    # vars covering each slot of the window; a block covering
                    # k slots of the window appears k times, i.e. it counts
                    # for the k slots it fills (H2 keeps ≤1 block per slot)
                    wvars: list = []
                    for pn in window:
                        wvars.extend(class_slot_vars.get((cid, did, pn), []))
                    if not wvars:
                        continue
                    budget = BREAK_RULE_MAX_FILLED - immutable_w
                    if budget <= 0:
                        model.add(sum(wvars) == 0)
                    else:
                        model.add(sum(wvars) <= budget)

        # ── soft objectives ─────────────────────────────────────────────

        # S2 – subject spread: penalise > SUBJECT_SPREAD_THRESHOLD blocks per class-subject-day
        for (cid, sid, did), var_list in subj_day_vars.items():
            if len(var_list) <= SUBJECT_SPREAD_THRESHOLD:
                continue
            total = model.new_int_var(0, len(var_list), f"sd_{cid}_{sid}_{did}")
            model.add(total == sum(var_list))
            excess = model.new_int_var(0, len(var_list) - SUBJECT_SPREAD_THRESHOLD,
                                       f"sdx_{cid}_{sid}_{did}")
            model.add(excess >= total - SUBJECT_SPREAD_THRESHOLD)
            penalty_terms.append(WEIGHT_SUBJECT_SPREAD * excess)

        # S3 – class daily balance: penalise > MAX_PERIODS_PER_CLASS_DAY
        class_day: Dict[Tuple[int, int], list] = defaultdict(list)
        for (cid, did, _pn), var_list in class_slot_vars.items():
            class_day[(cid, did)].extend(var_list)
        for (cid, did), var_list in class_day.items():
            total = model.new_int_var(0, len(var_list), f"cd_{cid}_{did}")
            model.add(total == sum(var_list))
            excess = model.new_int_var(0, len(var_list), f"cdx_{cid}_{did}")
            model.add(excess >= total - MAX_PERIODS_PER_CLASS_DAY)
            penalty_terms.append(WEIGHT_CLASS_BALANCE * excess)

        # S4 – teacher daily balance: penalise > MAX_PERIODS_PER_TEACHER_DAY
        teacher_day: Dict[Tuple[int, int], list] = defaultdict(list)
        for (tid, did, _pn), var_list in teacher_slot_vars.items():
            teacher_day[(tid, did)].extend(var_list)
        for (tid, did), var_list in teacher_day.items():
            total = model.new_int_var(0, len(var_list), f"td_{tid}_{did}")
            model.add(total == sum(var_list))
            excess = model.new_int_var(0, len(var_list), f"tdx_{tid}_{did}")
            model.add(excess >= total - MAX_PERIODS_PER_TEACHER_DAY)
            penalty_terms.append(WEIGHT_TEACHER_BALANCE * excess)

        # S5 – time preference: favour earlier periods
        for (bidx, did, pn_start), var in x.items():
            penalty_terms.append(WEIGHT_TIME_PREFERENCE * pn_start * var)

        # S6 – consecutive reward: encourage 2-period blocks
        for b in blocks:
            if b["size"] == 2:
                for var, _, _ in block_vars[b["idx"]]:
                    penalty_terms.append(-WEIGHT_CONSEC_REWARD * var)

        if penalty_terms:
            model.minimize(sum(penalty_terms))

        # ── 5. solve ────────────────────────────────────────────────────
        solver = cp_model.CpSolver()
        solver.parameters.max_time_in_seconds = 10.0
        solver.parameters.num_workers = 8
        solver.parameters.log_search_progress = False

        status = solver.solve(model)

        if status not in (cp_model.OPTIMAL, cp_model.FEASIBLE):
            # solver couldn't satisfy all hard constraints
            return {
                "placed": 0,
                "unplaced": unplaced
                + [
                    {
                        "class_id": b["class_id"],
                        "subject_id": b["subject_id"],
                        "teacher_id": b["teacher_id"],
                        "block_size": b["size"],
                        "reason": "Solver INFEASIBLE – too many constraints",
                    }
                    for b in blocks
                    if block_vars.get(b["idx"])
                ],
                "class_results": [],
                "solver_status": solver.status_name(status),
            }

        # ── 6. extract solution & build entries ─────────────────────────
        new_entries: list = []
        placed_per_class: Dict[int, int] = defaultdict(int)

        for t_idx, t in enumerate(triples):
            chosen = None
            for tp in triple_plans.get(t_idx, []):
                if solver.value(tp["sel"]):
                    chosen = tp
                    break
            if chosen is None:
                # solver skipped this triple (no feasible placement)
                for bidx in t["plans"][0]:
                    b = blocks[bidx]
                    unplaced.append(
                        {
                            "class_id": b["class_id"],
                            "subject_id": b["subject_id"],
                            "teacher_id": b["teacher_id"],
                            "block_size": b["size"],
                            "reason": "Could not be placed (no feasible slot)",
                        }
                    )
                continue

            for bidx in chosen["blocks"]:
                b = blocks[bidx]
                cid = b["class_id"]
                cls_obj = class_objs[cid]
                _, pid_by_pnum, _ = _class_periods(cls_obj)

                for var, did, pn_start in block_vars[bidx]:
                    if solver.value(var):
                        new_entries.append(
                            models.ClassRoutineEntry(
                                class_id=cid,
                                day_id=did,
                                period_id=pid_by_pnum[pn_start],
                                subject_id=b["subject_id"],
                                lead_teacher_id=b["teacher_id"],
                                num_periods=b["size"],
                                is_lab=False,
                            )
                        )
                        placed_per_class[cid] += b["size"]
                        break  # exactly one start per block

        # ── 7. bulk write ───────────────────────────────────────────────
        try:
            for entry in new_entries:
                db.add(entry)
            db.commit()
        except IntegrityError as e:
            db.rollback()
            logger.error("Database integrity error during routine commit: %s", e)
            return {
                "placed": 0,
                "unplaced": unplaced,
                "class_results": [],
                "solver_status": solver.status_name(status),
                "error": "Database constraint violation (duplicate slot or missing foreign key). Changes rolled back.",
                "warnings": warnings or None,
            }

        total_placed = sum(placed_per_class.values())

        class_results = []
        for ca in assignments:
            cid = ca["class_id"]
            p = placed_per_class.get(cid, 0)
            u = sum(
                1
                for item in unplaced
                if item.get("class_id") == cid
            )
            class_results.append({"class_id": cid, "placed": p, "unplaced": u})

        result: dict = {
            "placed": total_placed,
            "unplaced": unplaced,
            "class_results": class_results,
            "solver_status": solver.status_name(status),
        }
        if warnings:
            result["warnings"] = warnings
        return result
