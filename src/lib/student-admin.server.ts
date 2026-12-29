import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { nameKey } from "./student-pin";

// Clears a student's secret code and signs them out everywhere; results are kept.
// Reports whether a saved code was actually found, so the coach never sees a false success.
export async function resetCode(name: string) {
  const key = nameKey(name);
  const { data, error } = await supabaseAdmin.from("student_codes")
    .update({ pin_hash: null, failed_attempts: 0, locked_until: null, updated_at: new Date().toISOString() })
    .eq("name_key", key).select("name_key");
  if (error) throw new Error("Réinitialisation impossible.");
  const sessions = await supabaseAdmin.from("student_sessions").delete().eq("name_key", key);
  if (sessions.error) throw new Error("Réinitialisation impossible.");
  return { found: (data ?? []).length > 0 };
}
