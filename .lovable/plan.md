# Fixes from first feedback (Missions 2 and 3)

## 1. Mission 2: the speaker inside « Coup de pouce » doesn't play
- First, reproduce it in the preview: record an answer, tap « Coup de pouce », tap 🔊, and find out why no sound plays. The cause isn't confirmed yet. It's probably a clash with the microphone/replay player, or the model sentence's audio never loading.
- Fix it so the model sentence always plays in the same voice as every other example, after recording and before recording. The 🐌 slow button keeps working too.

## 2. Mission 3: clocks that are easy to read
- Replace the clock emojis (they only show whole hours) with a drawn clock face that has the numbers 1 to 12, minute marks, a short hour hand and a long minute hand.
- Each time question shows the exact time it asks about (8:20, 8:45, etc.), so students can read *twenty past eight* or *quarter to nine* straight from the clock.

## 3. Sentences already in the right order
- In « Remets dans l'ordre », the words currently appear in the correct order. They'll be shuffled each time, and never shown already in the right order.
- This applies to every mission, current and future.

## 4. Last exercise of Mission 3: clearer instructions
- Rewrite the Day 5 instructions so students know ahead of time that they need to remember the class start times. For example: « Lis bien l'emploi du temps de Tom et retiens l'heure de début de chaque cours : on va te poser des questions juste après. »
- Keep the timetable visible on the page just before the questions, with a short reminder line.

## 5. Clear school-object pictures (Mission 3, Day 2)
- Replace the emojis with one consistent illustration style (the same look as the Mission 1 and 2 cards), one picture per object, each easy to tell apart at a glance without tapping:
  - **ruler**: a long, straight, flat ruler with marks
  - **set square**: a clear triangle ruler (the English word on the card is « set square », so it's no longer confused with « ruler »)
  - **highlighter**: a thick fluorescent highlighter with its cap, plus a line of highlighted text
  - **pencil case**: an open zipped pouch with pens inside
  - plus the other objects in the list, redrawn in the same style
- Check every picture at phone size before finishing.

## Technical details
- Clock: an SVG component driven by `hh:mm`, used whenever a vocab/choice item has a time. The Mission 3 data gets a time field (schema updated in mission-schema.ts, SPEC.md updated).
- Sentence builder: shuffle `it.words` indices on mount, and reshuffle if the result matches the original order.
- Images: new files in src/assets/vocab registered in vocab-images.ts; the Mission 3 row in `themes` gets its wording updated (set square, Day 5 instructions).
- Audio: follows the existing rule of one continuous recording per text, with no browser speech.
