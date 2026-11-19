"""
One-time break arrangement for EXISTING class routines (break feature, Option 2).

Rule (same as the generator's H6): no class day may have 6 consecutive
filled slots — a break is an empty slot after the 4th or 5th period of
any run.

Semantics (per user decisions):
  * Filled slot = a slot holding a real class entry (theory or lab).
  * BREAK markers (group='BREAK') are breaks, not class time.
  * LC markers (group='LC') are IGNORED for the rule.
  * The only permitted fix is moving a THEORY entry to a slot that is
    completely empty (no row at all — not a class, not a marker) in the
    SAME day. Labs are never moved. Markers are never moved (moving a
    marker between empty slots changes nothing about the filled layout).
    (A same-day move can never create an H5 duplicate: the
    (class, subject, lead teacher, day) combination doesn't change.)

Only days that end up FULLY clean are applied; a day that cannot be
fully fixed is left 100% untouched and reported for manual handling.

Usage (inside the backend container, which has the app code):
  python _fix_breaks.py            # dry run (default) — report only
  python _fix_breaks.py --apply    # apply in a single transaction
"""
import argparse
from collections import defaultdict

from app.core.database_saas import SessionLocal
from app.models import models

MIN_RUN = 6      # a run of this many consecutive filled slots must be broken
MAX_GRID = 10    # hard cap on slot numbers (grid itself is taken from the shift)
MARKER_GROUPS = ('BREAK', 'LC')


# ── helpers ──────────────────────────────────────────────────────────────

def teachers_of(e):
    """All teacher ids attached to an entry (lead + up to 3 assists)."""
    tids = (e.lead_teacher_id, e.assist_teacher_1_id,
            e.assist_teacher_2_id, e.assist_teacher_3_id)
    return [t for t in tids if t]


def is_real(e):
    """True if the row holds a real class period (counts as 'filled')."""
    return e.group not in MARKER_GROUPS


def entry_span(e, start):
    """Slot numbers covered by an entry starting at `start`."""
    return list(range(start, start + (e.num_periods or 1)))


def first_run(filled, min_len=MIN_RUN):
    """Leftmost run of >= min_len consecutive slots -> (start, length) or None."""
    filled = sorted(filled)
    i, n = 0, len(filled)
    while i < n:
        j = i
        while j + 1 < n and filled[j + 1] == filled[j] + 1:
            j += 1
        if j - i + 1 >= min_len:
            return filled[i], j - i + 1
        i = j + 1
    return None


def day_layout(day_entries, moved, period_num):
    """slot -> list of entries covering it, for one class-day.

    `moved` maps entry_id -> new start slot (simulation of pending moves).
    Includes markers (they occupy slots even though they are not 'filled').
    """
    slots = defaultdict(list)
    for e in day_entries:
        start = moved.get(e.id, period_num.get(e.period_id))
        if start is None:
            continue
        for s in entry_span(e, start):
            slots[s].append(e)
    return slots


def filled_slots(slots):
    """Slot numbers that count as filled (real class entries only)."""
    return {
        s for s, es in slots.items()
        if any(is_real(e) for e in es)
    }


# ── core ─────────────────────────────────────────────────────────────────

def fix_day(day_entries, did, teacher_busy, period_num, grid_set):
    """Try to fix one class-day.

    Returns (ok, moves, reason).
    moves: list of (entry, old_start, new_start)
    Works on an internal copy of teacher_busy; the caller propagates
    the deltas into the shared map only when the day is fully fixed.
    """
    busy = {k: set(v) for k, v in teacher_busy.items()}
    moved = {}
    moves = []

    def apply_move(E, new_start):
        old = moved.get(E.id, period_num.get(E.period_id))
        for t in teachers_of(E):
            for s in entry_span(E, old):
                busy.setdefault((t, did), set()).discard(s)
            for s in entry_span(E, new_start):
                busy.setdefault((t, did), set()).add(s)
        moved[E.id] = new_start
        moves.append((E, old, new_start))

    for _ in range(20):
        slots = day_layout(day_entries, moved, period_num)
        filled = filled_slots(slots)
        run = first_run(filled)
        if run is None:
            return True, moves, None
        r_start, r_len = run

        moved_this_round = False
        for S in (r_start + 4, r_start + 5):  # after 4th / after 5th of the run
            if S not in grid_set:
                continue
            covering = slots.get(S, [])
            if not covering or any(e.is_lab for e in covering):
                continue  # a lab occupies the break slot — can't touch it
            for E in covering:
                if E.is_lab or not is_real(E):
                    continue
                size = E.num_periods or 1
                tids = teachers_of(E)
                best = None  # (rank, T)
                for T in range(1, MAX_GRID - size + 2):
                    span = list(range(T, T + size))
                    if not all(s in grid_set for s in span):
                        continue
                    if any(slots.get(s) for s in span):
                        continue  # slot not completely empty (class OR marker)
                    if any(s in busy.get((t, did), set()) for s in span for t in tids):
                        continue  # a teacher of this entry is busy there
                    # simulate — the day must stay clean after the move
                    trial = dict(moved)
                    trial[E.id] = T
                    tslots = day_layout(day_entries, trial, period_num)
                    if first_run(filled_slots(tslots)) is not None:
                        continue
                    # rank: prefer a target adjacent to a filled slot,
                    # then the one closest to the freed slot
                    adj = any((s - 1) in filled or (s + 1) in filled for s in span)
                    cand = (0 if adj else 1, abs(T - S))
                    if best is None or cand < best[0]:
                        best = (cand, T)
                if best is not None:
                    apply_move(E, best[1])
                    moved_this_round = True
                    break
            if moved_this_round:
                break

        if not moved_this_round:
            free = [s for s in sorted(grid_set) if not slots.get(s)]
            if not free:
                reason = "day is 10/10 full — no free slot to move into"
            elif all(
                not slots.get(S) or any(e.is_lab for e in slots.get(S, []))
                for S in (r_start + 4, r_start + 5) if S in grid_set
            ):
                reason = "break slot(s) hold lab(s)"
            else:
                reason = "no safe target slot (teachers busy or move would create a new run)"
            return False, moves, reason

    # iteration limit reached — report final state
    slots = day_layout(day_entries, moved, period_num)
    if first_run(filled_slots(slots)):
        return False, moves, "iteration limit reached"
    return True, moves, None


# ── main ─────────────────────────────────────────────────────────────────

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true",
                    help="apply the moves (default: dry run)")
    args = ap.parse_args()

    db = SessionLocal()
    try:
        working_days = {
            d.id: d for d in db.query(models.Day)
            .filter(models.Day.is_working_day == True).all()
        }
        periods = db.query(models.Period).all()
        period_num = {p.id: p.period_number for p in periods}
        entries = db.query(models.ClassRoutineEntry).all()
        classes = {c.id: c for c in db.query(models.Class).all()}
        subjects = {s.id: s.name for s in db.query(models.Subject).all()}
        teachers = {t.id: t.name for t in db.query(models.Teacher).all()}
        shifts = {s.id: s for s in db.query(models.Shift).all()}
        default_shift = next(
            (s for s in shifts.values() if s.is_default and s.is_active), None
        )

        # per-shift grid of period numbers (targets must exist in the shift)
        grid_by_shift = {}

        def grid_for(cls):
            sid = cls.shift_id or (default_shift.id if default_shift else None)
            if sid is None:
                return []
            if sid not in grid_by_shift:
                grid_by_shift[sid] = [
                    p.period_number for p in periods if p.shift_id == sid
                ]
            return sorted(grid_by_shift[sid])

        day_entries = defaultdict(list)
        for e in entries:
            if e.day_id in working_days:
                day_entries[(e.class_id, e.day_id)].append(e)

        # teacher busy: (teacher_id, day_id) -> set of slots (ALL entries
        # with teachers, theory and labs, every class; markers have none)
        teacher_busy = defaultdict(set)
        for e in entries:
            start = period_num.get(e.period_id)
            if start is None:
                continue
            for s in entry_span(e, start):
                for t in teachers_of(e):
                    teacher_busy[(t, e.day_id)].add(s)

        # (shift_id, period_number) -> period id  (for writing the moves)
        pid_by_shift_pnum = {(p.shift_id, p.period_number): p.id for p in periods}

        plan = []    # (cid, did, moves)  — days that end up fully clean
        stuck = []   # (cid, did, reason) — left untouched, for manual work

        for (cid, did) in sorted(day_entries):
            cls = classes.get(cid)
            if cls is None:
                continue
            grid = grid_for(cls)
            if not grid:
                continue
            ok, moves, reason = fix_day(
                day_entries[(cid, did)], did, teacher_busy,
                period_num, set(grid),
            )
            if ok and moves:
                plan.append((cid, did, moves))
                # propagate teacher availability for subsequent days
                for E, old, new in moves:
                    for t in teachers_of(E):
                        for s in entry_span(E, old):
                            teacher_busy[(t, did)].discard(s)
                        for s in entry_span(E, new):
                            teacher_busy[(t, did)].add(s)
            elif not ok:
                stuck.append((cid, did, reason))

        # baseline conflict stats (current data, before any change)
        tbook0 = defaultdict(set)
        clayout0 = defaultdict(lambda: defaultdict(set))
        for e in entries:
            start = period_num.get(e.period_id)
            if start is None:
                continue
            for s in entry_span(e, start):
                for t in teachers_of(e):
                    tbook0[(t, e.day_id, s)].add(e.id)
                clayout0[(e.class_id, e.day_id)][s].add(e.id)
        base_teacher_clashes = sum(1 for v in tbook0.values() if len(v) > 1)
        base_class_clashes = sum(
            1 for slots in clayout0.values() for v in slots.values() if len(v) > 1
        )

        # ── report ────────────────────────────────────────────────
        print("=" * 78)
        print("BREAK ARRANGEMENT — " + ("APPLY" if args.apply else "DRY RUN"))
        print("=" * 78)
        for cid, did, moves in plan:
            dn = working_days[did].day_number
            print(f"Class {cid} (day {dn}): {len(moves)} entry move(s)")
            for E, old, new in moves:
                subj = subjects.get(E.subject_id, f"subject#{E.subject_id}")
                lead = teachers.get(E.lead_teacher_id, "?")
                sz = E.num_periods or 1
                print(f"   entry #{E.id}  {subj} / {lead}   "
                      f"slots {old}-{old + sz - 1}  ->  slots {new}-{new + sz - 1}")
        for cid, did, reason in stuck:
            dn = working_days[did].day_number
            print(f"Class {cid} (day {dn}): LEFT FOR YOU — {reason}")
        print("-" * 78)
        total_moves = sum(len(m) for _, _, m in plan)
        print(f"Summary: {len(plan)} day(s) fully fixable ({total_moves} entries would move), "
              f"{len(stuck)} day(s) left for manual handling")
        print(f"Baseline conflicts: teacher double-bookings={base_teacher_clashes}, "
              f"class slot overlaps={base_class_clashes} (must not change after apply)")

        if not args.apply:
            print("(dry run — nothing changed; re-run with --apply to commit)")
            return

        if not plan:
            print("Nothing to apply.")
            return

        # ── apply in one transaction ──────────────────────────────
        try:
            for cid, did, moves in plan:
                cls = classes[cid]
                sid = cls.shift_id or (default_shift.id if default_shift else None)
                for E, old, new in moves:
                    pid = pid_by_shift_pnum.get((sid, new))
                    if pid is None:
                        raise RuntimeError(
                            f"no period row for shift {sid} period {new}"
                        )
                    E.period_id = pid
            db.commit()
        except Exception:
            db.rollback()
            raise
        print(f"COMMITTED {total_moves} move(s).")

        # ── post-apply verification (fresh read) ──────────────────
        db.expire_all()
        entries2 = db.query(models.ClassRoutineEntry).all()

        tbook = defaultdict(set)      # (teacher, day, slot) -> entry ids
        clayout = defaultdict(lambda: defaultdict(set))  # (class, day, slot) -> entry ids
        for e in entries2:
            start = period_num.get(e.period_id)
            if start is None:
                continue
            for s in entry_span(e, start):
                for t in teachers_of(e):
                    tbook[(t, e.day_id, s)].add(e.id)
                clayout[(e.class_id, e.day_id)][s].add(e.id)

        remaining = 0
        for (cid, did) in list(clayout.keys()):
            day_es = [e for e in entries2 if e.class_id == cid and e.day_id == did]
            sim_slots = day_layout(day_es, {}, period_num)
            if first_run(filled_slots(sim_slots)):
                remaining += 1
                dn = working_days.get(did)
                print(f"  !! still has a run of {MIN_RUN}+: class {cid} "
                      f"day {dn.day_number if dn else '?'}")

        teacher_clashes = sum(1 for v in tbook.values() if len(v) > 1)
        class_clashes = sum(1 for slots in clayout.values()
                            for v in slots.values() if len(v) > 1)
        print(f"Post-apply: class-days still with a run of {MIN_RUN}+: {remaining} "
              f"(should match the LEFT FOR YOU list)")
        print(f"Teacher double-bookings: {teacher_clashes} (baseline {base_teacher_clashes})")
        print(f"Class slot overlaps: {class_clashes} (baseline {base_class_clashes})")
    finally:
        db.close()


if __name__ == "__main__":
    main()
