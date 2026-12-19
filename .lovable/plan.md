# Margot’s personal bonus plan

## Goal and scope

Save **« Margot’s plan »** in the coach library as two focused **draft** bonus missions, alongside the shared 5ème · Term 1 missions. You review them there; neither mission is published for students and the app is not deployed. No Cataleya mission in this change and no automatic level assignment.

All student-facing content stays in French for explanations and English for practice. Each mission lasts five days, 5–7 minutes per day, with audio, vocabulary, English practice and record/replay. Keep supportive feedback, required mood checks and optional written feedback; no automated pronunciation scoring.

## What Margot’s saved work shows

The available results are from **7 and 11 November 2026**, not a current assessment of her level.

- Starter mission: **36/39** across five days.
- “My habits”: **39/43**. Four recorded errors: “five days **in week**” instead of “five days **a week**”; “I always **the feed pets**” instead of “I always **feed the pets**”; “She **don't**” instead of “She **doesn't**”; “Boudica **it's** a queen” instead of “Boudica **is** a queen”.
- Your oral comments praise her frequency answers and identify work on the **h** in *homework*, silent **l** in *walk*, a softer **r** in *horse*, *washing up*, and *finally*.
- The comment on *set* contains conflicting vowel guidance. Do not turn it into a pronunciation rule in the draft; flag it for your review, using the normal model audio rather than invented French phonetic spelling.
- Some older scores lost points without saved mistake details. Do not infer additional weaknesses from those scores.

These results support targeted consolidation, not repeating everything or assigning a CEFR level.

## Bonus 1 — “My routines: clear sentences”

Student title: **« Mes habitudes : des phrases bien construites »**.

| Day | Focus | Evidence of improvement |
| --- | --- | --- |
| 1 | A short starting check and “once/twice/five days a week” | Use “a week” correctly in new routine examples. |
| 2 | Subject → frequency adverb → verb → object | Build sentences such as “I usually feed the pets” without splitting the verb/object chunk. |
| 3 | “She doesn't” + base verb; contrast with “I don't” | Choose and build correct negative sentences with new subjects and chores. |
| 4 | Named subject + “is”; contrast with “It's” | Say “Boudica is a queen” and “It's a …” in their correct contexts. |
| 5 | Mixed check and a short spoken routine | Apply all four targets in fresh sentences, not memorised copies of the original questions. |

Revisit the same learning targets across days, but avoid duplicate questions within an exercise. Include a small starting and final check so the coach can compare concrete answers and mistake details.

## Bonus 2 — “My routines: clearer speaking”

Student title: **« Mes habitudes : parler plus clairement »**.

| Day | Focus | Practice |
| --- | --- | --- |
| 1 | Audible h in “homework” | Listen, repeat in complete sentences, record and replay. |
| 2 | Silent l in “walk” | Practise “I walk…” and “She walks…” in short routine sentences. |
| 3 | “washing up” and the -ing ending | Hear the /ŋ/ ending without adding a separate hard g; practise the full phrase naturally. |
| 4 | “horse” and “finally” | Use the existing British model: no rolled/overpronounced r, and clear first-syllable stress in “finally”. |
| 5 | Connected speech | Record a short evening routine and a Boudica description using the practised chunks. |

Use the same Kore voice, complete sentences and steady pace as the existing missions. Do not encode “never link washing and up” as a blanket rule: teach the target sound through natural model audio. You judge improvement by listening and commenting, not by an AI-generated speech score.

## What changes in the app

### Student space

- Above the shared missions, show **« Tes missions bonus »** only when the student has a verified identity and published assignments.
- Margot sees only bonuses assigned to her. Other students do not receive her bonus titles or content, even through a copied mission link.
- Each bonus uses the familiar day-by-day experience. Day 1 is open; later days unlock after the previous day is validated. Bonus missions do not force a new pass mark or lock the shared missions.
- You can publish Bonus 1 first, then Bonus 2 after reviewing her work, or publish both. Additional missions remain a later coach decision based on new evidence; no automatic endless mission generation.

### Coach space

- Add a recipient choice for an imported mission: **whole class / one student**, and show **« Bonus · Margot »** in the library and editor.
- Identify the two drafts together as **« Margot’s plan »**, with distinct sentence-accuracy and speaking titles. Keep them visible to the coach only, including if a recipient has not yet registered her code.
- Keep draft editing, student preview, publish and withdraw. Preview sends no results or recordings.
- Show a Bonus label in **« Qui a fait quoi »** and **« Exercices oraux »**, keeping the exact mission/day, mistake details, feedback and matching recordings.
- Keep your historical comments private to the coach; they inform exercises but are not copied onto the student page.

## Secure identity and changing devices

A first name alone is not enough. The existing code check returns a stable history identifier, but that identifier should not itself become the secret that authorises bonus access.

- After successful first-name + PIN verification, issue a separate random student session credential. Store only its hash on the server and use it for bonus reads and bonus submissions. The browser’s “verified” flag is not proof of access.
- A coach code reset revokes student sessions. Do not expose credentials, PIN hashes or session records in public reads or logs.
- On a tablet, Margot enters her name and code again, gets a new session for the same history, and receives the same assignments.
- **Correction to the earlier plan:** the current day-unlock progress is read from local storage only. Add a verified read of completed days and confidence from saved completions, merged with local progress, so validated days restore on a new device. Unfinished exercises are not transferred.
- The current database has Margot’s historical results but **no registered secret-code row under Margot**. Keep her bonuses in draft until she registers. Link her historical identity during code setup only when the existing records resolve to one history; if ambiguous, require the coach to choose the correct history. Do not guess, create a code for her, or reassign another student’s results.
- A four-digit PIN remains lightweight protection for learning exercises, not a suitable vault for sensitive personal information. Keep bonus content free of private personal details.

## Technical implementation

1. Add a nullable recipient history identifier to `themes`, indexed for assigned-mission reads. Bind assignments to the stable student history, not the display name. Keep existing shared missions unchanged.
2. Restrict direct published-mission access to unassigned missions for both anonymous and signed-in non-coach readers. Preserve coach access to every draft and assignment. Update both list and by-ID queries; filtering the homepage alone is insufficient.
3. Add a server-only student-session store with explicit grants and locked-down access. Extend the existing PIN flow to issue sessions; verify credentials inside student server functions before using privileged reads.
4. Add bounded server functions for bonus lists, by-ID mission access, validated progress restoration and bonus completion submission. Validate assignment, publication state and valid day on bonus submissions and recording uploads. Keep the existing coach role checks and bearer attachment.
5. Scope student query caches by verified identity; clear private cached data when switching students or resetting a session. Never pass personal content into public metadata or a public page loader.
6. Reuse the existing `Day[]` content schema and player. Seed the two complete five-day drafts once, validate every day (including vocabulary), and do not seed on page load. Update the coach recipient controls and both student mission entry paths.
7. Update `SPEC.md`, architecture rules and the roadmap with the personalised-mission model and correct cross-device behaviour. Record the added task to save **« Margot’s plan »** in the library as drafts without deployment. Keep page titles/descriptions app-specific without exposing a student’s private assignment.

## Checks before completion

- Unit/integration tests: Margot receives only her published bonuses; another student, an unverified caller, a forged history ID, an expired/revoked session and a copied private link cannot retrieve them. Drafts stay coach-only; shared missions stay available.
- Test bonus submission/recording assignment checks and identity-scoped caching when switching students.
- Test that a newly verified second device restores saved completed days and correct day locks; incomplete work does not appear as completed.
- Validate both mission drafts against the content schema and check each target has new starting/final questions. Oral improvement remains coach-reviewed.
- End-to-end with a test student: register a PIN, assign and publish a test bonus as coach, open it as the intended student, validate a day and record speech, then read back the result and audio in the coach views. Verify a different student cannot see it.
- Check the student and coach screens at phone and desktop sizes and confirm there are no current build/runtime errors.

## Delivery boundary

After approval, save **« Margot’s plan »** as two reviewable drafts in the coach library and prepare the secure bonus feature in the preview only. Do not publish either mission, deploy the app or create further missions in this change. Saving drafts changes the shared library data, so the coach can see them in the live library too, but students cannot. Her future bonus access waits for her own code registration, your mission-publication decision and a later app deployment.
