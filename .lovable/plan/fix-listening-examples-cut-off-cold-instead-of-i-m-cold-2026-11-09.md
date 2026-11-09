# Fix: listening examples cut off ("Cold" instead of "I'm cold")

## What's happening
The sentences in the missions are written correctly (for example "I'm cold"). The problem is the reading voice built into the browser: on some phones and computers it starts late and swallows the first word. Adding pauses didn't fix it on your device, so the plan is to stop relying on that voice.

## What will change
- Each English example will be read by a real, natural voice that plays a recorded audio file, and not by the browser's voice. Audio files always play from the very first sound, so "I'm cold" is heard in full.
- The audio for each sentence is made once, then kept, so it plays instantly the next times and costs nothing more.
- Sentences are read one after another, with a short pause between them.
- The slow button (snail) keeps working and plays the same audio more slowly.
- If the audio can't load (no internet, for example), the app falls back to the current browser voice, so the button never does nothing.
- This works for the built-in mission and for imported missions.

## Technical details
- New coach-free server function `getSpeech(text, slow)` using Lovable AI Gateway text-to-speech (British female voice), returning audio.
- Cache: private storage bucket `tts` keyed by a hash of the text; server checks the cache before generating. Input limited to 300 chars to prevent abuse.
- `speak()` in `src/lib/progress.ts` becomes: stop any current audio, fetch/cached URL, play an `<audio>` element (`playbackRate` 0.75 for slow); in-memory map avoids refetching; on error fall back to existing speechSynthesis code.
- Recording exercise's `speechSynthesis.cancel()` also stops the current audio.
- Verify in the browser that clicking 🔊 on "I'm cold" fetches and plays a full audio clip.
