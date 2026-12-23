import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { getStudentTheme } from "./bonus.functions";
import { DAYS, MISSION, type Day } from "./mission";

export type Theme = { id: string; grade: string; term: number; title: string; titleFr: string; pitchFr: string; days: Day[]; assignedTo?: string | null; planName?: string | null; builtin?: boolean };

// Week 1 ships with the app; coach-imported themes come from Lovable Cloud.
export const BUILTIN: Theme = {
  id: "survie", grade: "5ème", term: 1, title: MISSION.name, titleFr: MISSION.nameFr, pitchFr: MISSION.pitchFr, days: DAYS, builtin: true,
};

type Row = { id: string; grade: string; term: number; title: string; title_fr: string; pitch_fr: string; days: unknown; assigned_to?: string | null; plan_name?: string | null };
export const toTheme = (r: Row): Theme => ({ assignedTo:r.assigned_to??null, planName:r.plan_name??null, id: r.id, grade: r.grade, term: r.term, title: r.title, titleFr: r.title_fr || r.title, pitchFr: r.pitch_fr, days: (r.days as Day[]) ?? [] });

export const publishedThemesQuery = queryOptions({
  queryKey: ["themes", "published"],
  queryFn: async (): Promise<Theme[]> => {
    const { data, error } = await supabase.from("themes").select("id, grade, term, title, title_fr, pitch_fr, days").eq("status", "published").is("assigned_to",null).is("plan_name",null).order("created_at");
    if (error) throw error;
    return [BUILTIN, ...(data ?? []).map(toTheme)];
  },
});

export const themeQuery = (id: string, token?: string) => queryOptions({
  queryKey: ["theme", id, token ?? "public"],
  queryFn: async (): Promise<Theme | null> => {
    if (id === BUILTIN.id) return BUILTIN;
    if (token) {
      try {
        const row = await getStudentTheme({ data: { id, token } });
        if (row) return toTheme(row);
      } catch { /* An expired session must not block shared class missions. */ }
    }
    let query = supabase.from("themes").select("id, grade, term, title, title_fr, pitch_fr, days").eq("id", id);
    if (token) query = query.eq("status", "published").is("assigned_to", null).is("plan_name", null);
    const { data } = await query.maybeSingle();
    return data ? toTheme(data) : null;
  },
});

export const GRADES = ["6ème", "5ème", "4ème", "3ème"];
