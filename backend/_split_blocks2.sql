-- Round 2: split ANY remaining block whose span crosses a break.
-- Round 1 only covered blocks starting exactly on period 4/9; blocks
-- starting earlier (1, 3, 7, 8) can also straddle.
--
-- Rule: for an entry with period_number p and num_periods n:
--   if span [p, p+n-1] contains break 5  -> keep n' = 5-p  (p..4),
--                                           re-insert n-n' at id 25 (period 6)
--   if span [p, p+n-1] contains break 10 -> keep n' = 10-p (p..9),
--                                           re-insert n-n' at id 29 (period 11)
-- Conflict-free for the same reason as round 1: the overflow slots were
-- inside the block's own original (pre-migration) span.
BEGIN;

CREATE TEMP TABLE viol AS
SELECT e.id, e.class_id, e.day_id, e.period_id, p.period_number AS pn,
       e.num_periods, e.subject_id, e.is_lab, e.is_half_lab,
       e.lead_teacher_id, e.assist_teacher_1_id, e.assist_teacher_2_id,
       e.assist_teacher_3_id, e."group", e.lab_room, e.lab_group_id,
       CASE WHEN p.period_number < 5 THEN 5 - p.period_number
            ELSE 10 - p.period_number END AS keep_n,
       CASE WHEN p.period_number < 5 THEN 25 ELSE 29 END AS overflow_pid,
       e.num_periods - CASE WHEN p.period_number < 5 THEN 5 - p.period_number
                            ELSE 10 - p.period_number END AS overflow_n
FROM class_routine_entries e
JOIN periods p ON p.id = e.period_id
WHERE (p.period_number < 5  AND p.period_number + e.num_periods - 1 >= 5)
   OR (p.period_number < 10 AND p.period_number + e.num_periods - 1 >= 10);

-- sanity: nothing may cross BOTH breaks (would need two splits)
SELECT COUNT(*) AS crosses_both FROM viol WHERE pn < 5 AND pn + num_periods - 1 >= 10;
SELECT id, class_id, day_id, pn, num_periods, keep_n, overflow_n FROM viol ORDER BY id;

UPDATE class_routine_entries e
SET num_periods = v.keep_n
FROM viol v
WHERE e.id = v.id;

INSERT INTO class_routine_entries
  (class_id, day_id, period_id, subject_id, is_lab, is_half_lab,
   num_periods, lead_teacher_id, assist_teacher_1_id, assist_teacher_2_id,
   assist_teacher_3_id, "group", lab_room, lab_group_id)
SELECT class_id, day_id, overflow_pid, subject_id, is_lab, is_half_lab,
       overflow_n, lead_teacher_id, assist_teacher_1_id, assist_teacher_2_id,
       assist_teacher_3_id, "group", lab_room, lab_group_id
FROM viol;

COMMIT;
