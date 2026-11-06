import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { daySchema } from "./mission-schema";
import type { Day } from "./mission";

const fileSchema = z.object({
  name: z.string().max(200),
  kind: z.enum(["text", "pdf", "image"]),
  data: z.string().max(8_000_000),
});

async function assertCoach(ctx: { supabase: { rpc: (fn: "has_role", args: { _user_id: string; _role: "coach" }) => PromiseLike<{ data: boolean | null }> }; userId: string }) {
  const { data } = await ctx.supabase.rpc("has_role", { _user_id: ctx.userId, _role: "coach" });
  if (!data) throw new Error("Réservé à la coach.");
}

export const generateTheme = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({
    title: z.string().trim().min(1).max(120),
    grade: z.string().trim().min(1).max(20),
    term: z.number().int().min(1).max(3),
    files: z.array(fileSchema).min(1).max(8),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCoach(context);
    const { draftMission } = await import("./generate.server");
    let days: Day[];
    try {
      days = await draftMission(data);
    } catch (e) {
      console.error("draftMission failed", e);
      return { error: "L'IA n'a pas réussi à créer la mission. Réessaie, ou ajoute une fiche plus lisible." as const };
    }
    const { data: row, error } = await context.supabase.from("themes").insert({
      title: data.title, grade: data.grade, term: data.term, title_fr: data.title,
      days: days as never, source_names: data.files.map((f) => f.name), status: "draft",
    }).select("id").single();
    if (error) { console.error(error); return { error: "Enregistrement impossible." as const }; }
    return { id: row.id };
  });

export const regenerateDay = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({
    title: z.string().max(120), grade: z.string().max(20),
    day: daySchema, note: z.string().max(500).optional(),
    files: z.array(fileSchema).max(8),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCoach(context);
    const { redraftDay } = await import("./generate.server");
    try {
      return { day: await redraftDay({ ...data, day: data.day as Day }) };
    } catch (e) {
      console.error("redraftDay failed", e);
      return { error: "L'IA n'a pas réussi à refaire ce jour. Réessaie." as const };
    }
  });
