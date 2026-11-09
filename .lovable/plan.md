# Coach tracking: time per day + student summary

Students keep signing in with their first name only (no accounts).

## What you will get
1. **Time spent per day:** in « Qui a fait quoi », a new « Durée » column (for example « 6 min ») next to Score. Only the time the page is actually open and visible counts, so a tab left open in the background doesn't inflate it. Days finished before this change show « — ».
2. **Summary per student,** at the top of each student's card in « Qui a fait quoi »:
   - last visit (date)
   - days completed
   - average score (%)
   - average time per day
   - most common mistakes (the 3 questions she gets wrong most often)

## Technical details
- Migration: add `duration_seconds integer` (nullable) to `completions`; extend the anon INSERT policy check with `duration_seconds IS NULL OR duration_seconds BETWEEN 0 AND 7200`.
- DayPlayer: accumulate active seconds (count only while `document.visibilityState === "visible"`), keep it in the saved in-progress state so resuming a day keeps it, reset it when the student leaves without saving, and send it with the completion.
- coach.tsx: Durée column; per-student summary computed from the rows already loaded (mistakes grouped by question text).
- Test: summary maths (average score, average time, top-3 mistakes).
- SPEC.md: note time tracking and the summary.
