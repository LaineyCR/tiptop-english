# "Work in progress" message for empty classes/terms

When a student picks a class + term with no mission yet (e.g. 6ème, 4ème, 3ème, or 5ème T2/T3), the mission list shows a clear panel instead of the small line of text:

- 🚧 big icon, title **« Work in progress »**
- « Les missions de la {classe} · Trimestre {n} arrivent bientôt. Ta coach les prépare ! ✨ »
- Button **« Changer de classe ou de trimestre »** to go back to the choice screen.

As soon as the coach publishes a mission for that class/term, the message disappears automatically.

## Technical
Only `src/routes/index.tsx`, replacing the existing empty-state paragraph in `ThemeList`.
