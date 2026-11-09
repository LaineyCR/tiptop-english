# Show students who started a day without finishing it

## What happened tonight
- The published app had 9 visits today. Only one visit opened a mission day (Day 1 of « Mission survie »).
- Nothing was saved after 11:18 this morning: no finished day and no recording.
- Today the coach space only shows a day once the student taps « Valider ma journée ». She most likely opened Day 1 and left before the end. Nothing points to a bug.

## What will change
- When a student taps « C'est parti ! », the app saves « commencé » with her first name, the mission, the day and the time.
- In « Qui a fait quoi », that day appears in her card as a row marked « ⏳ Commencé, pas terminé ». When she finishes the day, the row becomes a normal result.
- These rows can be deleted with the same bin button as other results.

## Technical details
- Migration: add `status text not null default 'done'` (values `started` or `done`) to `completions`. Extend the anon INSERT check to allow both values. Add an anon UPDATE policy that only allows turning a row from `started` to `done` on the same device_id, theme and day. If that policy is too loose, finishing the day inserts a `done` row instead and the coach view hides the matching `started` row.
- DayPlayer: insert the `started` row on « C'est parti ! » (not in preview). `finish` keeps recording the `done` row.
- coach.tsx: show `started` rows with the badge; leave scores and averages out of them.
- Test: the coach view merges a started row with the done row for the same student, day and device.
- SPEC.md: document it.
