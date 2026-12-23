import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { nameKey } from "./student-pin";

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES: Record<string, string> = { webm: "audio/webm", ogg: "audio/ogg", m4a: "audio/mp4" };

// Students have no accounts, so uploads go through the server: the file is only stored
// when the name + history id match a registered student, keeping files in that student's folder.
export const uploadRecording = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({
    token:z.string().max(100).optional(),
    studentName: z.string().trim().min(1).max(40),
    deviceId: z.string().regex(/^[0-9a-fA-F-]{36}$/),
    themeId: z.string().min(1).max(100),
    themeTitle: z.string().max(200),
    day: z.number().int().min(1).max(10),
    dayTitle: z.string().max(200),
    promptFr: z.string().min(1).max(2000),
    model: z.string().min(1).max(2000),
    ext: z.enum(["webm", "ogg", "m4a"]),
    audio: z.string().min(1).max(Math.ceil(MAX_BYTES * 4 / 3) + 4),
  }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: student } = await supabaseAdmin.from("student_codes").select("device_id, pin_hash").eq("name_key", nameKey(data.studentName)).maybeSingle();
    if (!student?.pin_hash || student.device_id !== data.deviceId) return { ok: false };
    const { data: theme }=await supabaseAdmin.from("themes").select("assigned_to,plan_name,status,days").eq("id",data.themeId).maybeSingle();
    if(data.themeId!=="survie" && (!theme || theme.status!=="published"))return {ok:false};
    if(theme?.assigned_to || theme?.plan_name){
      if(!data.token)return {ok:false};
      const {verifySession,accessibleTheme}=await import("./student-session.server");
      const verified=await verifySession(data.token);
      const accessible=await accessibleTheme(data.themeId,verified.history_id);
      if(!accessible || verified.history_id!==data.deviceId || !Array.isArray(accessible.days) || !accessible.days.some(d=>d&&typeof d==='object'&&!Array.isArray(d)&&d['day']===data.day))return {ok:false};
    }
    const bytes = Uint8Array.from(atob(data.audio), (c) => c.charCodeAt(0));
    if (bytes.byteLength > MAX_BYTES) return { ok: false };
    const path = `rec/${data.deviceId}/${crypto.randomUUID()}.${data.ext}`;
    const up = await supabaseAdmin.storage.from("recordings").upload(path, bytes, { contentType: TYPES[data.ext] });
    if (up.error) { console.error("recording upload failed", up.error); return { ok: false }; }
    const { error } = await supabaseAdmin.from("recordings").insert({ student_name: data.studentName, device_id: data.deviceId, theme_id: data.themeId, theme_title: data.themeTitle, day: data.day, day_title: data.dayTitle, prompt_fr: data.promptFr, model: data.model, path });
    if (error) { console.error("recording row failed", error); await supabaseAdmin.storage.from("recordings").remove([path]); return { ok: false }; }
    return { ok: true };
  });
