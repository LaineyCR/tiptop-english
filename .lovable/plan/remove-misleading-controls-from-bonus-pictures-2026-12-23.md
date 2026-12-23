# Remove misleading controls from bonus pictures

## Confirmed issue
The screenshot and the original “Finally, I feed the pets.” illustration both show three circles at the bottom, one filled blue with a tick. They are embedded artwork, not interactive controls. They can make students think an answer is already selected.

## Changes
1. Remove the three circles and tick from this illustration, preserving the girl feeding the cat and dog, the two bowls, colours and drawing style.
2. Inspect the other pictures used in both Margot bonus drafts for embedded radio-button-like circles, ticks or progress indicators. Remove any such misleading symbols while preserving meaningful scene details.
3. Replace only affected bonus picture references.
4. Check the revised pictures in « Aperçu élève », including the listening answer cards, and run the existing bonus-image tests.

## Boundaries
Keep the actual answer cards, answer feedback and « Réécouter » button unchanged. Do not modify published class missions. Both Margot missions remain drafts, with no publication or deployment.

## Technical details
Create replacement image assets and save their returned asset pointers. Update only the affected mission-scoped entries in src/lib/bonus-images.ts. Keep original assets intact so earlier versions do not lose their pictures.
