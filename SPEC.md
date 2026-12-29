# TipTop Go — Product & Learning Specification

Living document. Updated as the prototype evolves. Last update: 2026-12-27.

## 1. Vision

Help French middle-school students (collège) build a solid spoken-English
foundation. Primary school gives them ~1h/week of light English; collège jumps
to 3–4h taught mostly in English, which intimidates struggling students.
TipTop Go bridges that gap: every concept is first explained in friendly
French, then practised entirely in English.

- **Name:** TipTop Go (from "TipTop English") — fun for francophones, not tied
  to one grade. First version targets 5ème, Term 1.
- **Format:** imported missions have 1–5 short days, chosen from source content rather than a forced week. A short lesson may need only one, two or three days; never add repetitive days to reach five. Published mission content is never rewritten by this rule.
- **Tone:** supportive, non-punitive. Mistakes are explained, never sanctioned.
- **Audience:** student-only for now; no coach/teacher dashboard yet.

## 2. Core learning model: the 3-Step Spiral

Every day follows the same spiral. Translation is a *scaffold*, never the
exercise itself.

| Step | Name | What happens | Language |
|------|------|--------------|----------|
| 1 | **Comprendre** (bridge) | The day's concept explained in French, contrasted with French habits ("le piège des Français"). | French |
| 2 | **Les briques** (vocab) | Chunks introduced **audio-first with an image**, then a listening game: hear a chunk, tap the matching picture. Zero French. | English + images |
| 3 | **Entraînement & Mission** (practice) | Listen-and-repeat, quizzes, sentence building, then a spoken micro-mission (record & replay). | English |

### Why (research grounding)

- **Chunking / lexical approach:** words are learned as ready-made blocks
  ("Can I…?", "a headache"), not isolated dictionary pairs. Students assemble
  sentences from Lego bricks instead of translating word by word.
- **Audio-first (phonological priming):** students *hear* a chunk before
  *reading* it, so French spelling habits don't distort pronunciation.
- **Image association (dual coding):** each chunk is anchored to an emoji/image,
  creating a direct sound→meaning link that bypasses French.
- **Comprehensible input + spiral:** the same chunks reappear across the day's
  activities and later days (e.g. Day 5 boss recycles Days 1–4).
- **Low affective filter:** mood check-in/out, encouraging feedback, no scores
  shown as punishment.

### Vocabulary rules

1. A word never travels alone — always inside a chunk ("have a headache",
   "Could you…?").
2. New chunks are heard before they are read.
3. The matching game uses no French: sound → matching picture only. Future missions use clear drawn illustrations; published mission pictures and emojis remain unchanged.
4. French translation remains available one tap away everywhere else
   (the 🇫🇷 help button on phrases).

### Listening and spoken-example standards

Clear oral comprehension and spoken practice are core priorities for French
students. These standards apply to all existing missions and all future
imported, edited, or newly created content:

- One consistent British English voice for all model audio; never silently
  switch to a different device voice when playback fails.
- Read every word of the displayed example, including the beginning of each
  sentence. Play a sentence series as one continuous recording.
- Maintain a natural, steady pace throughout, without rushing the last sentence;
  keep short, clear pauses between sentences.
- Avoid a noticeable opening pause; retain only a tiny protective audio buffer.
- Slow listening uses the same recording at a slower playback speed, not a
  different voice. Clear, intelligible input takes priority over speed.
- Day 3’s quiz is titled “There is OR there are”; its listening control reads
  the title and the entire English instruction together, with French help retained.

## 3. Current content — Week 1 "Mission survie au collège"

Built from the 5ème Term 1 class documents.

| Day | Theme | Chunks (briques) | Practice |
|-----|-------|------------------|----------|
| 1 🥶 | Dire comment je me sens (BE vs HAVE) | I'm cold/hot/thirsty, a headache, a stomachache | listen, quiz BE/HAVE |
| 2 🙋 | Demander poliment (Can I / Could you) | Can I…?, Could you…?, open the window, repeat please, a tissue | listen, sentence building, speaking |
| 3 🖼️ | Décrire une image (there is/are, BE+ING) | I can see, there is, there are, a poster, is talking, are listening | listen, quiz, speaking |
| 4 📅 | Dire une date (ordinaux, the…of…) | the twenty-first, of August, of March, I was born on | listen, quiz, speaking |
| 5 👋 | Se présenter + Boss final | What's your name?, How old…?, Where…?, When…? | listen, boss quiz (recycles Days 1–4), speaking |

## 4. Technical rules

- Lesson content types live in `src/lib/mission.ts` (Week 1 "Survie" ships
  built in). New missions are imported by the coach and stored in Lovable
  Cloud, organised Classe → Trimestre → Thème.
- **Import flow (coach only):** upload class sheets (.docx, PDF, photos) → AI
  drafts a compact 1–5-day mission following the 3-step spiral → coach reviews, edits,
  previews, can redo one day with a note → publish / unpublish.
- **Revise, don't re-teach:** imported missions reinforce what was taught in
  class. French bridges recall the essentials and the French trap in 2–4
  sentences; the AI may only use content from the coach's sheets.
- **Students:** no full accounts. First name (mandatory) + 4-digit secret code
  protect a stable history across devices. Class and term are kept on the device.
  Each completed day is sent with the first name (theme, day, mood before/after,
  date) to the coach's "Qui a fait quoi" view. Same first name = add an initial.
- Activity kinds: `bridge`, `vocab`, `listen`, `choice`, `build`, `speak`.
- Each day has a distinct purpose; avoid filler days and duplicate or reworded questions within the same day and across days. Vocabulary may be recycled only for a genuinely different task (recognise → build → speak), not to repeat a quiz. Oral consolidation uses bridge → vocab with `practiceOnly: true` (listen/repeat, no matching quiz) → speak. Existing vocab games are unchanged when the flag is absent.
- New imports validate consecutive day numbers from 1, with at most 5 days; existing coach-edited content keeps its broader schema limit. Progress summaries use the mission's actual day count.
- 5ème T2 “My School Profile” uses three days: personality/BE, school habits with singular/plural subjects and nouns, then speaking-only consolidation. Same lesson vocabulary, varied tasks; no new grammar beyond the supplied lesson and requested subject contrasts.
- Choice activities may include `instructionEn`; their full title and English
  instruction use the shared model-audio playback, including imported content.
- All model audio, regardless of mission source, uses the shared `speak()` →
  `getSpeech()` path: cached Kore recordings with steady-pace instructions,
  continuous playback, and a 60 ms opening buffer. Normal playback is 1×;
  slow playback is 0.75×. Old cached examples are updated on their next listen.
  Playback failures offer a retry rather than switching to device speech.
- Progress per mission lives in localStorage; completed days are also recorded
  for the coach. After code verification on a new device, validated completed days
  and confidence restore from completions; incomplete exercises do not transfer.
- Voice recordings are saved in private storage for coach feedback. Personal
  bonus recordings additionally require the verified student session and matching
  mission assignment.
- Coach account: the first account created becomes the coach; nobody else
  gets access. The sign-in form is password-manager friendly (Edge, Chrome,
  Safari). « Se souvenir de cet appareil » (on by default); unchecked = signed
  out when the browser closes. No forced periodic password change (NIST
  800-63B); leaked-password check is on.

## 5. Open decisions

- Consent & storage model for saving progress/recordings beyond the device.
- Coach/parent dashboard (out of scope until consent is decided).
- Automated pronunciation scoring: **rejected** — record & replay only.

## Times and pictures
- Any vocab chunk or quiz question about a time carries a `time` ("8:45"); it is shown as a drawn clock with numbers 1–12, minute marks and two hands, never a clock emoji.
- Pictures for objects must be unambiguous at phone size without tapping (one consistent illustration style).
- Every picture or emoji must show exactly what its sentence says (a football sentence shows football), in all missions, bonus missions and AI drafts; check each card before saving.
- All future missions, imported drafts and personal bonuses use drawn illustrations in the approved style (flat, clean outlines, no text), with natural, varied colours chosen to make the meaning clear; blue dominance is not required. Each new vocabulary chunk or sentence needs a clear, phone-readable picture that conveys its meaning, not an unrelated generic placeholder: the picture–text connection is an essential learning aid.
- Never change pictures, emojis or content in already published missions. If the same sentence appears in a published mission, scope its new illustration to the new mission only.
- « Remets dans l'ordre » words are always shuffled and never shown already in the correct order.

## Student secret code
- After entering their first name, a student chooses (first time / after a coach reset) or types a 4-digit secret code. Existing students choose one on their next visit; their history is kept.
- A device where the code was entered stays remembered; a new device or the same name elsewhere needs the code, and then restores that student's history.
- 5 wrong attempts lock the name for 5 minutes. Another student with the same name adds an initial (Margot D.).
- The coach can « Réinitialiser le code » per student in « Qui a fait quoi »; results are not deleted.


## Change compliance checks
- Run `bun run test` before considering a change complete; `bun run test:spec` runs the dedicated SPEC compliance suite.
- The automated suite checks content-adaptive consecutive day counts, the daily French bridge → vocabulary → practice spiral, duplicate prompts across days, mission-scoped illustrations for new content, shuffled sentence-building words, drawn clocks, and the documented colour rule.
- Existing audio, student-entry, PIN, bonus-access and theme-access tests remain part of the full suite.
- Automated tests cannot judge whether a drawing semantically matches its sentence. Inspect every new illustration in the preview at phone size before saving or publishing; check the preview before publishing any change.

## Personal bonus missions
- Coach library stores private student-specific missions alongside shared class missions. “Margot’s plan” contains two five-day revisions: sentence accuracy and clearer speech, based on her “My habits” history from 11 November 2026.
- Personal bonuses appear next to shared class missions only for the assigned, code-verified student. Publishing a bonus never makes it visible to other students.
- Targets come only from correction-enabled activity and coach oral comments; earlier score-only work is not evidence. No automatic CEFR assignment or pronunciation scoring.
- themes.assigned_to holds a stable history UUID selected by the coach; plan_name groups private drafts, including unassigned drafts. First name alone is never the assignment key.
- Public reads exclude assigned missions and personal plans, even by ID. Coach selects an existing history while the mission is draft.
- PIN verification issues a random student session credential; only its hash is stored in server-only student_sessions. Bonus reads, completions and recordings check the session, assignment and publication. A code reset revokes sessions without deleting results.
- student_history_links records coach-selected history when duplicate historical devices exist. Unambiguous legacy history is recovered at registration; ambiguous history requires coach selection and histories are never merged automatically. Older results from another device are attached to a student's history only as a one-time correction the coach confirms for that named student.
- Validated days and confidence restore from completions on a new verified device. Incomplete exercises do not transfer. Shared class missions remain unchanged.
- Bonus student content excludes private coach comments. Coach preview does not save results or recordings.

## Coach testing tools
- « Voir comme l'élève » (in « Qui a fait quoi ») opens a read-only view of one student: the shared missions, only the bonuses assigned to that student's history, and each day as validated, open or locked. It needs no student code, saves nothing, and links to the mission preview for the exercises.
- Each student card shows whether a secret code is active. Resetting a code reports whether a code was really cleared; it never claims success when nothing changed.
- Live flows (code entry, unlocking, recordings) are tested with one dedicated test name, never with a real student's name.
