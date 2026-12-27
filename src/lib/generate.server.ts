import { generateResponse } from "@lovable.dev/ai-gateway";
import { daySchema, importedDaysSchema } from "./mission-schema";
import type { Day } from "./mission";

export type SourceFile = { name: string; kind: "text" | "pdf" | "image"; data: string };

const FORMAT = `Format JSON attendu : { "days": Day[] }
Day = { "day": number, "emoji": string, "title": string (anglais), "titleFr": string (nom précis du sujet + point de langue, ex. « Mes sensations : BE ou HAVE ? »), "goalFr": string (objectif clair en une phrase), "source": string (nom de la fiche utilisée), "activities": Activity[] }
Activity est l'un de :
- { "kind":"bridge", "title":string, "fr":string[] (2-4 phrases courtes en français), "rule":[{"label":string,"text":string}] (optionnel) }
- { "kind":"vocab", "title":"Les briques du jour", "frIntro":string, "practiceOnly":boolean optionnel (true pour un jour oral sans jeu de reconnaissance), "chunks":[{"en":string,"emoji":string}] (3-6 briques en phrases, UN emoji chacun, qui montre exactement ce que dit la phrase : football → ⚽, jamais un emoji générique ou sans rapport) }
- { "kind":"listen", "title":string, "frIntro":string, "phrases":[{"en":string,"fr":string,"tip":string optionnel (astuce de prononciation)}] }
- { "kind":"choice", "title":string, "frIntro":string, "questions":[{"prompt":string,"options":string[2-3],"answer":index,"why":string}] }
- { "kind":"build", "title":string, "frIntro":string, "items":[{"fr":string,"words":string[] (mots mélangés),"answer":string (les mots dans l'ordre, joints par un espace)}] }
- { "kind":"speak", "title":string, "frIntro":string, "prompts":[{"fr":string,"model":string}] }`;

const RULES = `Tu crées une mission de RÉVISION pour une élève française de collège qui a déjà vu cette leçon en classe.
Règles pédagogiques (obligatoires) :
- Réviser et renforcer, NE PAS réenseigner : le pont en français (bridge) rappelle en 2-4 phrases l'essentiel et le piège français, il ne refait pas le cours.
- Choisis 1 à 5 jours selon la richesse réelle des fiches. Une fiche courte reste courte : aucun jour ajouté pour remplir une semaine. Chaque jour a un objectif distinct.
- Spirale en 3 étapes chaque jour, dans cet ordre : 1) bridge en français, 2) vocab (briques audio + image, aucune traduction), 3) pratique en anglais. Choisis les activités pertinentes, pas systématiquement listen + choice + build + speak.
- Un jour de consolidation orale peut contenir seulement bridge, vocab avec practiceOnly:true, puis speak : pas de quiz écrit ni de jeu de reconnaissance répété.
- À l'intérieur d'un même jour, ne duplique ni ne reformule une question, une consigne ou un exercice pour demander deux fois la même réponse. Chaque activité doit apporter une tâche réellement différente.
- Ne répète pas la même question ou le même exercice d'un jour à l'autre. Une brique ou une phrase peut revenir seulement pour un nouveau but (reconnaître → construire → parler), jamais pour refaire le même quiz; pas de quiz de mémorisation arbitraire lorsque plusieurs réponses sont grammaticalement correctes.
- Pas de lettres de liste (A, B, F…) comme noms de personnages. Les variations de sujet autorisées restent dans les notions de la fiche.
- Utilise UNIQUEMENT le contenu, le vocabulaire et les phrases des fiches fournies. N'invente pas de nouvelle notion.
- Ton bienveillant, tutoiement, zéro stress. Phrases courtes. Séances courtes adaptées au contenu, sans imposer une durée artificielle.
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
  const raw = (await ask(`Crée une mission compacte de 1 à 5 jours pour le thème « ${opts.title} », classe de ${opts.grade}, trimestre ${opts.term}. Choisis le minimum de jours utiles d'après les fiches, numérotés de 1 à N. N'étire jamais une courte leçon en 5 jours. Une consolidation finale n'est utile que si elle change la tâche, par exemple parler plutôt que refaire les mêmes quiz.`, opts.files)) as { days?: unknown };
  return importedDaysSchema.parse(raw.days) as Day[];
}

export async function redraftDay(opts: { title: string; grade: string; day: Day; files: SourceFile[]; note?: string | undefined }): Promise<Day> {
  const raw = (await ask(`Refais uniquement le jour ${opts.day.day} du thème « ${opts.title} » (${opts.grade}). Version actuelle : ${JSON.stringify(opts.day)}. ${opts.note ? `Demande de la coach : ${opts.note}` : "Propose une meilleure version."} Renvoie { "days": [ce seul jour] }.`, opts.files)) as { days?: unknown[] };
  return daySchema.parse({ ...(raw.days?.[0] as object), day: opts.day.day }) as Day;
}
