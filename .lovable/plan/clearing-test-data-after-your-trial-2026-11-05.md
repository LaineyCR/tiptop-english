# Clearing test data after your trial

## What gets stored while you test
- Which days are finished, and the face you picked to show how you felt (saved only on the phone or computer you test on).
- Voice recordings are never saved: they disappear when you leave the page.
- Nothing is sent to a server, so there is no shared data to clean up.

## How to clear it
1. **From the app (already there):** on the home page, tap "Recommencer la semaine" at the bottom. All days lock again except Day 1, and the faces you picked are removed.
2. **If you want it fully clean:** I can add a small "Effacer toutes mes données" link to the home page that wipes everything the app saved on that device, with a confirmation question first.

## When you're done testing
Tell me what you noticed and whether you want option 2. I'll make the fixes and clear the data the way you choose.

## Technical details
- Progress lives in localStorage under the key `tiptop-go-progress-v1`; the existing reset writes an empty record.
- Option 2 would remove that key with `localStorage.removeItem` behind a confirmation dialog.
