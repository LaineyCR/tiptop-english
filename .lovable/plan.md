# Fix late audio + rework the "Love or hate?" question

## 1. Audio that keeps playing on the next page
Today, when a student leaves a step, nothing stops the voice: a sentence that was still loading starts playing on the next page.
- Stop any audio the moment the student changes step (next, previous, leaving the day).
- A sound that was still loading for the previous page is dropped, never played late.

## 2. The 5-second wait before the voice starts
The delay comes from two things: each tap asks the server for a fresh link and checks it, and the first-ever tap on a sentence also creates the recording.
- **Prepare the day's audio in advance:** when a day opens, the app quietly gets every sentence of that day ready (word cards, examples, instructions), so taps play almost instantly.
- **Faster server answer:** skip the extra check on recordings that already exist, and keep links in the browser for the session.
- **Coach preview warms the sound too:** opening « Aperçu élève » prepares all recordings of the mission, so students never wait for the first creation.
- Same voice, same pace, same tiny opening pause — no change to the audio rules.

## 3. "Love or hate?" — question 4
"Laquelle est la plus forte ?" is vague (strong how?). Replace with a clear, English-first question tied to the like/love scale:
- Prompt: **« Which one means you love it the most? »** with French help « Laquelle veut dire que tu adores le plus ? »
- Options unchanged: I like / I'm crazy about / I don't mind — answer: I'm crazy about.
- Explanation: « I'm crazy about = j'adore, tout en haut de l'échelle. »

If you prefer another wording (e.g. turn it into a sentence: « Complete: I ___ football, it's my favourite sport! »), tell me.

## Technical details
- `DayPlayer`: call `stopSpeaking()` in an effect on `step` change and on unmount; `Vocab` clears its pending `setTimeout`s on unmount.
- `progress.ts`: `prefetchSpeech(texts[])` fills `urlCache`; called from DayPlayer with all chunk/phrase/rule/instruction texts of the day.
- `speech.functions.ts`: return the signed URL directly when the object exists (use `list`/download-free existence check instead of HEAD fetch); extend link validity.
- Update the My habits theme row (Day 1, "Love or hate?" Q4) via migration-free data update.
- Add a test: changing step stops audio and a late-resolving URL never plays.
