# Coach tracking: average time + common mistakes

Students keep signing in with their first name only (no accounts).

## What you will get
At the top of each student's card in « Qui a fait quoi », one short line:
- **Temps moyen par jour** (for example « ⏱️ 6 min en moyenne »)
- **Erreurs les plus fréquentes**: the 3 questions she gets wrong most often

Only the time the page is actually open and visible counts. Days finished before this change don't count towards the average. Nothing else in the coach space changes (no new column).

## Technical details
- Migration: add `duration_seconds integer` (nullable) to `completions`; extend the anon INSERT policy check with `duration_seconds IS NULL OR duration_seconds BETWEEN 0 AND 7200`.
- DayPlayer: accumulate seconds while `document.visibilityState === "visible"`, keep them in the saved in-progress state, reset them when the student leaves without saving, and send them with the completion.
- coach.tsx: per-student summary line computed from the rows already loaded (mistakes grouped by question).
- Test: average time and top-3 mistakes calculation.
- SPEC.md: note it.
