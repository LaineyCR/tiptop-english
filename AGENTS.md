<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Lesson content types live in src/lib/mission.ts (validated by src/lib/mission-schema.ts); Week 1 is built in, imported missions are rows in the `themes` table with the same Day[] JSON, so screens render any mission generically.
- AI drafting runs server-side in src/lib/generate.server.ts via coach-only server functions; .docx text is extracted in the browser, PDFs/images are sent to the model directly.
- Imported missions use 1–5 consecutive days chosen from source content, never padding to five; progress and previews use the actual day count. No duplicate or reworded questions within a day or across days; reuse content only for a different learning task.
- Students have no accounts: first name + 4-digit code (hashed in `student_codes`, server-only access via src/lib/student.functions.ts) maps to a stable history id kept in localStorage; completed days (with mistake details) go to `completions`, recordings upload to the private `recordings` bucket + `recordings` table (anon insert, coach-only read/comment).
- Coach access = `coach` row in user_roles (first account auto-assigned by trigger); coach pages live under src/routes/_authenticated/.
- The product/learning specification lives in SPEC.md at the project root; update it in the same change as any learning-model or content-structure change.
- Every day follows the 3-step spiral (bridge in French → vocab chunks audio+picture → practice/mission in English); new days must include a `vocab` activity.
- New missions, imports and personal bonus drafts use clear drawn illustrations in the approved style (flat, clean outlines, no text), with natural, varied colours chosen for meaning; they must be readable at phone size and matched exactly to each vocabulary chunk or sentence. This image–meaning link is essential for learning. Check every card before saving, never reuse an unrelated placeholder, and never change published mission pictures or content; scope new illustrations to the new mission when sentences overlap.
- Spoken examples use one continuous Kore recording per text with sentence punctuation, steady-pace instructions, and leading PCM silence; never fall back to browser speech, which changes voice and can clip beginnings.
- Optional choice-activity instructionEn is validated with mission content and played with its title through the shared speech path so instructions keep the same audio standards as examples.

- Personal mission access uses first name + PIN to obtain a server-verified hashed student session, then a stable history UUID assignment; never trust the browser verified flag or use a history UUID as a secret. Public theme reads exclude personal plans, and bonus reads, writes and recordings require verified assignment.
- Historical identity ambiguity is resolved by a coach-selected student_history_links entry, never by merging histories automatically or by name alone (older results are attached to one history only as a one-time data correction the coach confirms per student, since a shared first name could mix two children); completion reads restore only validated progress for the verified identity.
