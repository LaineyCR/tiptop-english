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

export const listBonusRecipients=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
  await assertCoach(context);
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const {data,error}=await supabaseAdmin.from('completions').select('student_name,device_id,created_at,theme_title').order('created_at',{ascending:false}).limit(1000);
  if(error)throw new Error('Élèves indisponibles.');
  const seen=new Set<string>();
  return (data??[]).filter(r=>{if(seen.has(r.device_id))return false;seen.add(r.device_id);return true;}).map(r=>({id:r.device_id,name:r.student_name,label:`${r.student_name} · ${r.theme_title} · ${r.created_at.slice(0,10)}`}));
});
export const assignBonus=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(d=>z.object({id:z.string().uuid(),historyId:z.string().uuid().nullable()}).parse(d)).handler(async({data,context})=>{
  await assertCoach(context);
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const {data:theme}=await context.supabase.from('themes').select('status,plan_name').eq('id',data.id).single();
  if(!theme || theme.status!=='draft')throw new Error('Retire la mission avant de changer son destinataire.');
  if(data.historyId){
    const {data:history}=await supabaseAdmin.from('completions').select('student_name').eq('device_id',data.historyId).limit(1).single();
    if(!history)throw new Error('Historique introuvable.');
    const {nameKey}=await import('./student-pin');
    const key=nameKey(history.student_name);
    const {data:student}=await supabaseAdmin.from('student_codes').select('device_id').eq('name_key',key).maybeSingle();
    if(student && student.device_id!==data.historyId)throw new Error('Le code de cet élève est lié à un autre historique.');
    const {error}=await supabaseAdmin.from('student_history_links').upsert({name_key:key,history_id:data.historyId});
    if(error)throw new Error('Association impossible.');
  }
  const {error}=await context.supabase.from('themes').update({assigned_to:data.historyId}).eq('id',data.id).eq('status','draft');
  if(error)throw new Error('Association impossible.');
  return {ok:true};
});
