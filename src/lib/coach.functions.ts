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

// Read-only snapshot of what one student sees: shared missions, their own bonuses and validated days.
export const getStudentView=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).inputValidator(d=>z.object({historyId:z.string().max(100)}).parse(d)).handler(async({data,context})=>{
  await assertCoach(context);
  if(!/^[0-9a-fA-F-]{36}$/.test(data.historyId)) return null;
  const {data:rows,error}=await context.supabase.from('completions').select('student_name,theme_id,day').eq('device_id',data.historyId).order('created_at',{ascending:false}).limit(1000);
  if(error) throw new Error('Élève indisponible.');
  const latest=rows?.[0];
  if(!latest) return null;
  const {data:themes,error:themeError}=await context.supabase.from('themes').select('id,grade,term,title,title_fr,pitch_fr,days,assigned_to,plan_name').eq('status','published').order('created_at').limit(500);
  if(themeError) throw new Error('Missions indisponibles.');
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const {data:codes}=await supabaseAdmin.from('student_codes').select('pin_hash').eq('device_id',data.historyId);
  const {visibleTo}=await import('./student-view');
  const seen=visibleTo((themes??[]).map(t=>({...t,assignedTo:t.assigned_to,planName:t.plan_name})),data.historyId);
  const done:Record<string,number[]>={};
  for(const r of rows) done[r.theme_id]=[...new Set([...(done[r.theme_id]??[]),r.day])];
  const strip=(t:(typeof seen.shared)[number])=>({id:t.id,grade:t.grade,term:t.term,title:t.title,title_fr:t.title_fr,pitch_fr:t.pitch_fr,days:t.days,assigned_to:t.assigned_to,plan_name:t.plan_name});
  return {name:latest.student_name,hasCode:(codes??[]).some(c=>!!c.pin_hash),lastThemeId:latest.theme_id,shared:seen.shared.map(strip),bonuses:seen.bonuses.map(strip),done};
});
