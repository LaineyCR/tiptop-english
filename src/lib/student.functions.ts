import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { PIN_RE, MAX_ATTEMPTS, LOCK_MINUTES, nameKey } from "./student-pin";

async function hashPin(pin: string, salt: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: 100_000 }, key, 256);
  return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function makeHash(pin: string) {
  const salt = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${salt}:${await hashPin(pin, salt)}`;
}

// Tells the homepage whether this first name already has a code (no private data returned).
export const checkStudentName = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ name: z.string().trim().min(1).max(40) }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row } = await supabaseAdmin.from("student_codes").select("pin_hash").eq("name_key", nameKey(data.name)).maybeSingle();
    return { hasCode: !!row?.pin_hash };
  });

// Creates, sets (after a coach reset) or checks the code; returns the student's history id on success.
export const unlockStudent = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ name: z.string().trim().min(1).max(40), pin: z.string().regex(PIN_RE), deviceId: z.string().regex(/^[0-9a-fA-F-]{36}$/) }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { issueSession } = await import("./student-session.server");
    const key = nameKey(data.name);
    const { data: row } = await supabaseAdmin.from("student_codes").select("*").eq("name_key", key).maybeSingle();
    if (!row) {
      const { data: link } = await supabaseAdmin.from("student_history_links").select("history_id").eq("name_key",key).maybeSingle();
      const { data: histories } = await supabaseAdmin.from("completions").select("device_id").ilike("student_name",data.name).limit(500);
      const ids = [...new Set((histories??[]).map(r=>r.device_id))];
      if(ids.length>1 && !link) return {ok:false as const,error:"Ta coach doit choisir ton historique avant de créer ton code."};
      const historyId=link?.history_id ?? ids[0] ?? crypto.randomUUID();
      const { error } = await supabaseAdmin.from("student_codes").insert({ name_key: key, display_name: data.name, device_id: historyId, pin_hash: await makeHash(data.pin) });
      if (error) return { ok: false as const, error: "Réessaie dans un instant." };
      return { ok: true as const, deviceId: historyId, token: await issueSession(data.name,historyId), created: true };
    }
    if (!row.pin_hash) {
      await supabaseAdmin.from("student_codes").update({ pin_hash: await makeHash(data.pin), failed_attempts: 0, locked_until: null, updated_at: new Date().toISOString() }).eq("name_key", key);
      return { ok: true as const, deviceId: row.device_id, token: await issueSession(data.name,row.device_id), created: true };
    }
    if (row.locked_until && new Date(row.locked_until) > new Date()) {
      return { ok: false as const, error: `Trop d'essais. Attends ${LOCK_MINUTES} minutes ou demande à ta coach.` };
    }
    const [salt, hash] = row.pin_hash.split(":");
    if ((await hashPin(data.pin, salt!)) === hash) {
      await supabaseAdmin.from("student_codes").update({ failed_attempts: 0, locked_until: null }).eq("name_key", key);
      return { ok: true as const, deviceId: row.device_id, token: await issueSession(data.name,row.device_id), created: false };
    }
    const fails = row.failed_attempts + 1;
    const lock = fails >= MAX_ATTEMPTS;
    await supabaseAdmin.from("student_codes").update({ failed_attempts: lock ? 0 : fails, locked_until: lock ? new Date(Date.now() + LOCK_MINUTES * 60_000).toISOString() : null }).eq("name_key", key);
    return { ok: false as const, error: lock ? `Trop d'essais. Attends ${LOCK_MINUTES} minutes ou demande à ta coach.` : `Ce n'est pas le bon code (${MAX_ATTEMPTS - fails} essai(s) restant(s)). Si tu es une autre élève, ajoute ton initiale (ex. Margot D.).` };
  });

async function assertCoach(ctx: { supabase: { rpc: (fn: "has_role", args: { _user_id: string; _role: "coach" }) => PromiseLike<{ data: boolean | null }> }; userId: string }) {
  const { data } = await ctx.supabase.rpc("has_role", { _user_id: ctx.userId, _role: "coach" });
  if (!data) throw new Error("Réservé à la coach.");
}

export const listStudentCodes = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertCoach(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data } = await supabaseAdmin.from("student_codes").select("name_key, pin_hash");
    return (data ?? []).map((r) => ({ nameKey: r.name_key, hasCode: !!r.pin_hash }));
  });

export const resetStudentCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ name: z.string().trim().min(1).max(40) }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCoach(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("student_sessions").delete().eq("name_key",nameKey(data.name));
    await supabaseAdmin.from("student_codes").update({ pin_hash: null, failed_attempts: 0, locked_until: null, updated_at: new Date().toISOString() }).eq("name_key", nameKey(data.name));
    return { ok: true };
  });
