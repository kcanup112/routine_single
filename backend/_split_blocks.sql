-- Split multi-period blocks that now straddle the two new breaks.
-- After the break migration, entries starting on period 4 (id 24, 09:30) or
-- period 9 (id 28, 13:40) with num_periods >= 2 span into break slots
-- (period 5 = 10:20-11:10, period 10 = 14:30-15:20). Students must be free
-- during breaks, so each such block is split AROUND the break:
--   keep the part before the break (num_periods=1 at the same start),
--   re-insert the remaining periods immediately AFTER the break.
--
-- Mapping (period_id is stable; numbers changed with the migration):
--   (id 24 = period 4, n=2) -> (id 24, n=1) + (id 25, n=1)   09:30 | break | 11:10
--   (id 24 = period 4, n=3) -> (id 24, n=1) + (id 25, n=2)   09:30 | break | 11:10-12:50
--   (id 28 = period 9, n=2) -> (id 28, n=1) + (id 29, n=1)   13:40 | lunch | 15:20
--   (id 28 = period 9, n=3) -> (id 28, n=1) + (id 29, n=2)   13:40 | lunch | 15:20-17:00
--
-- Conflict-free proof: the post-break slots (id 25/26 for the morning,
-- id 29/30 for the afternoon) were part of the SAME block's old span before
-- the migration, so no other entry for that (class, day) can occupy them.
-- Total teaching periods, days, subjects and teachers are all preserved.
BEGIN;

CREATE TEMP TABLE affected_splits AS
SELECT id, class_id, day_id, period_id, subject_id, is_lab, is_half_lab,
       num_periods, lead_teacher_id, assist_teacher_1_id, assist_teacher_2_id,
       assist_teacher_3_id, "group", lab_room, lab_group_id
FROM class_routine_entries
WHERE period_id IN (24, 28) AND num_periods >= 2;

SELECT COUNT(*) AS splitting FROM affected_splits;

-- 1) trim originals so they end before the break
UPDATE class_routine_entries
SET num_periods = 1
WHERE id IN (SELECT id FROM affected_splits);

-- 2) re-insert the post-break portion right after the break
INSERT INTO class_routine_entries
  (class_id, day_id, period_id, subject_id, is_lab, is_half_lab,
   num_periods, lead_teacher_id, assist_teacher_1_id, assist_teacher_2_id,
   assist_teacher_3_id, "group", lab_room, lab_group_id)
SELECT class_id, day_id,
       CASE WHEN period_id = 24 THEN 25 ELSE 29 END,  -- id 25 = period 6, id 29 = period 11
       subject_id, is_lab, is_half_lab,
       num_periods - 1,
       lead_teacher_id, assist_teacher_1_id, assist_teacher_2_id, assist_teacher_3_id,
       "group", lab_room, lab_group_id
FROM affected_splits;

COMMIT;
