import {beforeEach,describe,it,expect,vi} from 'vitest';
const state=vi.hoisted(()=>({session:null as unknown,student:null as unknown,theme:null as unknown,error:null as unknown,writes:[] as unknown[],filters:[] as unknown[]}));
vi.mock('@/integrations/supabase/client.server',()=>({supabaseAdmin:{from:(table:string)=>{const q:any={select:()=>q,eq:(key:string,value:unknown)=>{state.filters.push([table,key,value]);return q;},maybeSingle:async()=>({data:table==='student_sessions'?state.session:table==='student_codes'?state.student:state.theme,error:state.error}),insert:async(value:unknown)=>{state.writes.push(value);return {error:state.error};}};return q;}}}));
vi.mock('@tanstack/react-start/server',()=>({setResponseHeader:vi.fn()}));
import {accessibleTheme,digest,issueSession,verifySession} from '@/lib/student-session.server';
beforeEach(()=>{state.session={name_key:'margot',history_id:'margot-history',expires_at:new Date(Date.now()+100000).toISOString()};state.student={pin_hash:'hash',device_id:'margot-history',display_name:'Margot'};state.theme={assigned_to:'margot-history',plan_name:'Margot’s plan',status:'published'};state.error=null;state.writes=[];state.filters=[];});
describe('Personal mission identity',()=>{
 it('authorises a verified session for its own history',async()=>{expect((await verifySession('session')).history_id).toBe('margot-history');});
 it('rejects an absent or forged credential',async()=>{state.session=null;await expect(verifySession('forged')).rejects.toThrow();});
 it('rejects an expired session',async()=>{state.session={name_key:'margot',history_id:'margot-history',expires_at:'2020-01-01'};await expect(verifySession('session')).rejects.toThrow();});
 it('rejects a reset code',async()=>{state.student={pin_hash:null,device_id:'margot-history'};await expect(verifySession('session')).rejects.toThrow();});
 it('rejects a mismatched history even with a session row',async()=>{state.student={pin_hash:'hash',device_id:'other'};await expect(verifySession('session')).rejects.toThrow();});
 it('stores a hash, never the session credential',async()=>{const token=await issueSession('Margot','margot-history');const row=state.writes[0] as {token_hash:string};expect(row.token_hash).toBe(await digest(token));expect(row.token_hash).not.toBe(token);});
 it('lets only the assigned history read a copied bonus link',async()=>{expect(await accessibleTheme('bonus','other')).toBeNull();expect(await accessibleTheme('bonus','margot-history')).not.toBeNull();});
 it('filters out drafts at the data read',async()=>{await accessibleTheme('bonus','margot-history');expect(state.filters).toContainEqual(['themes','status','published']);});
 it('keeps unassigned personal plans private',async()=>{state.theme={assigned_to:null,plan_name:'Margot’s plan'};expect(await accessibleTheme('bonus','margot-history')).toBeNull();});
 it('allows shared published missions',async()=>{state.theme={assigned_to:null,plan_name:null};expect(await accessibleTheme('shared','margot-history')).not.toBeNull();});
});
