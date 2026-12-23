import { generateResponse } from "@lovable.dev/ai-gateway";
import { daySchema, daysSchema } from "./mission-schema";
import type { Day } from "./mission";

export type SourceFile = { name: string; kind: "text" | "pdf" | "image"; data: string };

const FORMAT = `Format JSON attendu : { "days": Day[] }
Day = { "day": number, "emoji": string, "title": string (anglais), "titleFr": string (nom précis du sujet + point de langue, ex. « Mes sensations : BE ou HAVE ? »), "goalFr": string (objectif clair en une phrase), "source": string (nom de la fiche utilisée), "activities": Activity[] }
Activity est l'un de :
- { "kind":"bridge", "title":string, "fr":string[] (2-4 phrases courtes en français), "rule":[{"label":string,"text":string}] (optionnel) }
- { "kind":"vocab", "title":"Les briques du jour", "frIntro":string, "chunks":[{"en":string,"emoji":string}] (4-6 briques, UN emoji chacun, qui montre exactement ce que dit la phrase : football → ⚽, jamais un emoji générique ou sans rapport) }
- { "kind":"listen", "title":string, "frIntro":string, "phrases":[{"en":string,"fr":string,"tip":string optionnel (astuce de prononciation)}] }
- { "kind":"choice", "title":string, "frIntro":string, "questions":[{"prompt":string,"options":string[2-3],"answer":index,"why":string}] }
- { "kind":"build", "title":string, "frIntro":string, "items":[{"fr":string,"words":string[] (mots mélangés),"answer":string (les mots dans l'ordre, joints par un espace)}] }
- { "kind":"speak", "title":string, "frIntro":string, "prompts":[{"fr":string,"model":string}] }`;

const RULES = `Tu crées une mission de RÉVISION pour une élève française de collège qui a déjà vu cette leçon en classe.
Règles pédagogiques (obligatoires) :
- Réviser et renforcer, NE PAS réenseigner : le pont en français (bridge) rappelle en 2-4 phrases l'essentiel et le piège français, il ne refait pas le cours.
- Spirale en 3 étapes chaque jour, dans cet ordre : 1) bridge en français, 2) vocab (briques audio + emoji, aucune traduction), 3) pratique en anglais (listen puis choice ou build) et finir par speak quand c'est pertinent.
- Utilise UNIQUEMENT le contenu, le vocabulaire et les phrases des fiches fournies. N'invente pas de nouvelle notion.
- Ton bienveillant, tutoiement, zéro stress. Phrases courtes. 5 à 7 minutes par jour.
- Anglais britannique simple, adapté à 11-13 ans.
- Pour "build", "answer" doit être exactement les "words" remis dans l'ordre et joints par des espaces.
Réponds uniquement en JSON.`;

function content(files: SourceFile[]) {
  return files.map((f) => {
    if (f.kind === "text") return { type: "input_text" as const, text: `--- Fiche : ${f.name} ---\n${f.data.slice(0, 40000)}` };
    if (f.kind === "image") return { type: "input_image" as const, image_url: f.data, detail: "auto" as const };
    return { type: "input_file" as const, filename: f.name, file_data: f.data };
  });
}

async function ask(prompt: string, files: SourceFile[]): Promise<unknown> {
  const res = await generateResponse({
    model: "openai/gpt-6-astra",
    instructions: RULES,
    text: { format: { type: "json_object" } },
    input: [{ role: "user", content: [{ type: "input_text", text: `${prompt}\n\n${FORMAT}\n\nRéponds en JSON.` }, ...content(files)] }],
  });
  const r = res as unknown as { output_text?: string; output?: { type: string; content?: { type: string; text?: string }[] }[] };
  const text = r.output_text ?? r.output?.flatMap((o) => o.content ?? []).filter((c) => c.type === "output_text").map((c) => c.text ?? "").join("") ?? "";
  return JSON.parse(text);
}

export async function draftMission(opts: { title: string; grade: string; term: number; files: SourceFile[] }): Promise<Day[]> {
  const raw = (await ask(`Crée une mission de 5 jours (day 1 à 5) pour le thème « ${opts.title} », classe de ${opts.grade}, trimestre ${opts.term}. Le jour 5 peut être un « Boss » qui mélange les pièges des jours précédents.`, opts.files)) as { days?: unknown };
  return daysSchema.parse(raw.days) as Day[];
}

export async function redraftDay(opts: { title: string; grade: string; day: Day; files: SourceFile[]; note?: string | undefined }): Promise<Day> {
  const raw = (await ask(`Refais uniquement le jour ${opts.day.day} du thème « ${opts.title} » (${opts.grade}). Version actuelle : ${JSON.stringify(opts.day)}. ${opts.note ? `Demande de la coach : ${opts.note}` : "Propose une meilleure version."} Renvoie { "days": [ce seul jour] }.`, opts.files)) as { days?: unknown[] };
  return daySchema.parse({ ...(raw.days?.[0] as object), day: opts.day.day }) as Day;
}
