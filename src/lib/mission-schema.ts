import { z } from "zod";
import type { Day } from "./mission";

// Runtime validation for mission content (AI drafts + coach edits). Mirrors the types in mission.ts.
const s = (max = 400) => z.string().trim().min(1).max(max);

export const activitySchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("bridge"), title: s(120), fr: z.array(s(600)).min(1).max(6), rule: z.array(z.object({ label: s(40), text: s(200) })).max(4).optional() }),
  z.object({ kind: z.literal("vocab"), title: s(120), frIntro: s(400), practiceOnly: z.boolean().optional(), chunks: z.array(z.object({ en: s(80), emoji: s(16), time: z.string().regex(/^([01]?\d|2[0-3]):[0-5]\d$/).optional() })).min(3).max(8) }),
  z.object({ kind: z.literal("listen"), title: s(120), frIntro: s(400), phrases: z.array(z.object({ en: s(200), fr: s(200), tip: z.string().max(120).optional() })).min(1).max(10) }),
  z.object({ kind: z.literal("choice"), title: s(120), frIntro: s(400), instructionEn: s(400).optional(), questions: z.array(z.object({ prompt: s(200), promptFr: z.string().max(200).optional(), time: z.string().regex(/^([01]?\d|2[0-3]):[0-5]\d$/).optional(), options: z.array(s(120)).min(2).max(4), answer: z.number().int().min(0).max(3), why: s(200) })).min(1).max(8) }),
  z.object({ kind: z.literal("build"), title: s(120), frIntro: s(400), items: z.array(z.object({ fr: s(200), words: z.array(s(40)).min(2).max(10), answer: s(200) })).min(1).max(6) }),
  z.object({ kind: z.literal("speak"), title: s(120), frIntro: s(400), prompts: z.array(z.object({ fr: s(200), model: s(300) })).min(1).max(4) }),
]);

export const daySchema = z.object({
  day: z.number().int().min(1).max(10),
  emoji: s(16),
  title: s(120),
  titleFr: s(120),
  goalFr: s(300),
  source: z.string().max(120).default(""),
  activities: z.array(activitySchema).min(2).max(8),
}).refine((d) => d.activities.some((a) => a.kind === "vocab"), { message: "Chaque jour doit contenir une activité vocab" });

export const daysSchema = z.array(daySchema).min(1).max(10);

// Newly imported missions are compact; legacy coach edits retain their existing limits.
export const importedDaysSchema = z.array(daySchema).min(1).max(5).superRefine((days, ctx) => {
  days.forEach((d, i) => {
    if (d.day !== i + 1) ctx.addIssue({ code: z.ZodIssueCode.custom, path: [i, "day"], message: "Les jours doivent se suivre à partir de 1" });
  });
});

export function parseDays(input: unknown): Day[] {
  return daysSchema.parse(input) as Day[];
}
