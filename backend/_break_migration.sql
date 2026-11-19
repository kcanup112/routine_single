-- Break migration for shift 3 (all 16 classes use it)
-- Adds two full 50-min breaks: after period 4 (10:20) and after period 8 (14:30).
-- Existing period ROWS are kept (routine entries reference period_id);
-- they are only renumbered and shifted later in the day.
-- Final layout (12 slots, day 07:00-17:00):
--   1-4  P1-P4        (07:00-10:20, unchanged)
--   5    Break 50 min (10:20-11:10)
--   6-9  P5-P8        (11:10-14:30, shifted +50 min)
--   10   Lunch Break  (14:30-15:20)
--   11   P9           (15:20-16:10, shifted +100 min)
--   12   P10          (16:10-17:00, shifted +100 min)
BEGIN;

-- 1. Shift: extend end time, record break config so future regeneration matches
UPDATE shifts
SET end_time = '17:00:00',
    break_after_periods = '{4,8}',
    break_durations = '{50,50}'
WHERE id = 3;

-- 2. Renumber + shift teaching periods (IDs unchanged; highest number first
--    because UNIQUE(shift_id, period_number) exists)
UPDATE periods SET name = 'Period 10', period_number = 12, start_time = '16:10:00', end_time = '17:00:00' WHERE id = 30; -- was P10 14:30-15:20
UPDATE periods SET name = 'Period 9',  period_number = 11, start_time = '15:20:00', end_time = '16:10:00' WHERE id = 29; -- was P9 13:40-14:30
UPDATE periods SET name = 'Period 8',  period_number = 9,  start_time = '13:40:00', end_time = '14:30:00' WHERE id = 28; -- was P8 12:50-13:40
UPDATE periods SET name = 'Period 7',  period_number = 8,  start_time = '12:50:00', end_time = '13:40:00' WHERE id = 27; -- was P7 12:00-12:50
UPDATE periods SET name = 'Period 6',  period_number = 7,  start_time = '12:00:00', end_time = '12:50:00' WHERE id = 26; -- was P6 11:10-12:00
UPDATE periods SET name = 'Period 5',  period_number = 6,  start_time = '11:10:00', end_time = '12:00:00' WHERE id = 25; -- was P5 10:20-11:10

-- 3. Insert the two break rows into the freed slots
INSERT INTO periods (shift_id, period_number, name, start_time, end_time, type, is_teaching_period, is_active, created_at, updated_at)
VALUES (3, 5,  'Break (50 min)', '10:20:00', '11:10:00', 'break', false, true, now(), now()),
       (3, 10, 'Lunch Break',    '14:30:00', '15:20:00', 'lunch', false, true, now(), now());

COMMIT;
