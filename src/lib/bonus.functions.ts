import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
const credentials=z.object({token:z.string().min(1).max(100)});
export const listBonusMissions=createServerFn({method:'POST'}).inputValidator(d=>credentials.parse(d)).handler(async({data})=>{
  const {verifySession}=await import('./student-session.server');
  const student=await verifySession(data.token);
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const {data:rows,error}=await supabaseAdmin.from('themes').select('id,grade,term,title,title_fr,pitch_fr,days,assigned_to,plan_name').eq('assigned_to',student.history_id).eq('status','published').order('created_at').limit(100);
  if(error) throw new Error('Missions indisponibles.');
  return rows??[];
});
export const getStudentTheme=createServerFn({method:'POST'}).inputValidator(d=>credentials.extend({id:z.string().uuid()}).parse(d)).handler(async({data})=>{
  const {verifySession,accessibleTheme}=await import('./student-session.server');
  const student=await verifySession(data.token);
  return accessibleTheme(data.id,student.history_id);
});
export const getStudentProgress=createServerFn({method:'POST'}).inputValidator(d=>credentials.extend({id:z.string().min(1).max(100)}).parse(d)).handler(async({data})=>{
  const {verifySession,accessibleTheme}=await import('./student-session.server');
  const student=await verifySession(data.token);
  if(data.id!=='survie' && !await accessibleTheme(data.id,student.history_id)) throw new Error('Mission indisponible.');
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const {data:rows,error}=await supabaseAdmin.from('completions').select('day,mood_after').eq('device_id',student.history_id).eq('theme_id',data.id).order('created_at',{ascending:false}).limit(500);
  if(error) throw new Error('Progression indisponible.');
  return rows??[];
});
export const saveBonusCompletion=createServerFn({method:'POST'}).inputValidator(d=>credentials.extend({id:z.string().uuid(),day:z.number().int().min(1).max(10),moodBefore:z.number().int().min(0).max(3),moodAfter:z.number().int().min(0).max(3),score:z.object({ok:z.number().int().min(0).max(500),total:z.number().int().min(0).max(500)}).nullable(),mistakes:z.array(z.object({q:z.string().max(2000),expected:z.string().max(2000),given:z.string().max(2000)})).max(50),feedback:z.string().max(500).nullable()}).refine(d=>!d.score||d.score.ok<=d.score.total).parse(d)).handler(async({data})=>{
  const {verifySession,accessibleTheme}=await import('./student-session.server');
  const student=await verifySession(data.token);
  const theme=await accessibleTheme(data.id,student.history_id);
  if(!theme?.assigned_to || !Array.isArray(theme.days) || !theme.days.some(d=>d&&typeof d==='object'&&!Array.isArray(d)&&d['day']===data.day)) throw new Error('Mission indisponible.');
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  if(data.day>1){const {data:previous}=await supabaseAdmin.from('completions').select('id').eq('device_id',student.history_id).eq('theme_id',theme.id).eq('day',data.day-1).limit(1);if(!previous?.length)throw new Error('Valide le jour précédent.');}
  const {error}=await supabaseAdmin.from('completions').insert({student_name:student.display_name,device_id:student.history_id,theme_id:theme.id,theme_title:theme.title_fr||theme.title,day:data.day,mood_before:data.moodBefore,mood_after:data.moodAfter,score:data.score?.ok??null,score_max:data.score?.total??null,mistakes:data.mistakes,feedback:data.feedback});
  if(error) throw new Error('Enregistrement impossible.');
  return {ok:true};
});
