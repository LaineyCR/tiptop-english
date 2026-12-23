import { supabaseAdmin } from '@/integrations/supabase/client.server';
import { nameKey } from './student-pin';
import { setResponseHeader } from '@tanstack/react-start/server';
export async function digest(token: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  return [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2,'0')).join('');
}
export async function issueSession(name: string, historyId: string) {
  const token = crypto.randomUUID() + crypto.randomUUID();
  const { error } = await supabaseAdmin.from('student_sessions').insert({token_hash: await digest(token), name_key:nameKey(name), history_id:historyId, expires_at:new Date(Date.now()+30*86400000).toISOString()});
  if(error) throw new Error('Connexion impossible.');
  setResponseHeader('Cache-Control','private, no-store');
  return token;
}
export async function verifySession(token: string) {
  setResponseHeader('Cache-Control','private, no-store');
  const {data, error} = await supabaseAdmin.from('student_sessions').select('name_key,history_id,expires_at').eq('token_hash',await digest(token)).maybeSingle();
  if(error || !data || new Date(data.expires_at).getTime()<=Date.now()) throw new Error('Entre à nouveau ton code secret.');
  const {data:student} = await supabaseAdmin.from('student_codes').select('pin_hash,device_id,display_name').eq('name_key',data.name_key).maybeSingle();
  if(!student?.pin_hash || student.device_id!==data.history_id) throw new Error('Entre à nouveau ton code secret.');
  return {...data,display_name:student.display_name};
}
export async function accessibleTheme(id:string, historyId:string) {
  const {data,error}=await supabaseAdmin.from('themes').select('*').eq('id',id).eq('status','published').maybeSingle();
  if(error || !data || (data.assigned_to ? data.assigned_to!==historyId : !!data.plan_name)) return null;
  return data;
}
