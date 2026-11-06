import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { BUILTIN } from "@/lib/themes";

export const Route = createFileRoute("/_authenticated/coach")({
  head: () => ({ meta: [{ title: "Ma bibliothèque — Coach TipTop Go" }, { name: "description", content: "Missions et suivi des élèves." }, { property: "og:title", content: "Coach TipTop Go" }, { property: "og:description", content: "Missions et suivi des élèves." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: CoachHome,
});

const MOODS = ["😰", "😕", "🙂", "😄"];

function CoachHome() {
  const [tab, setTab] = useState<"lib" | "suivi">("lib");
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-5 pb-16 pt-8">
      <header className="flex items-center justify-between">
        <p className="font-display text-2xl">TipTop<span className="text-accent">Go!</span> <span className="text-base text-muted-foreground">· Coach</span></p>
        <div className="flex items-center gap-3">
          <Link to="/" className="rounded-full bg-secondary px-3 py-1.5 text-xs font-bold text-secondary-foreground">Espace élève</Link>
          <button onClick={() => supabase.auth.signOut().then(() => location.assign("/"))} className="flex items-center gap-1 text-sm text-muted-foreground"><LogOut className="size-4" /> Déconnexion</button>
        </div>
      </header>
      <div className="mt-6 flex gap-2">
        {([["lib", "Ma bibliothèque"], ["suivi", "Qui a fait quoi"]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`rounded-full px-4 py-2 font-bold ${tab === k ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{l}</button>
        ))}
      </div>
      {tab === "lib" ? <Library /> : <Tracking />}
    </main>
  );
}

function Library() {
  const { data, isLoading } = useQuery({
    queryKey: ["coach-themes"],
    queryFn: async () => (await supabase.from("themes").select("id, grade, term, title, status, created_at, days").order("grade").order("term").order("created_at")).data ?? [],
  });
  const rows = [{ id: BUILTIN.id, grade: BUILTIN.grade, term: BUILTIN.term, title: BUILTIN.titleFr, status: "intégrée", days: BUILTIN.days as unknown }, ...(data ?? [])];
  const groups = new Map<string, typeof rows>();
  rows.forEach((r) => { const k = `${r.grade} · Trimestre ${r.term}`; groups.set(k, [...(groups.get(k) ?? []), r]); });
  return (
    <section className="mt-6">
      <Link to="/coach-import" className="flex items-center justify-center gap-2 rounded-2xl bg-accent py-4 font-bold text-accent-foreground"><Plus /> Importer des fiches de cours</Link>
      {isLoading && <p className="mt-6 text-muted-foreground">Chargement…</p>}
      {[...groups].map(([g, list]) => (
        <div key={g} className="mt-8">
          <h2 className="text-sm font-bold uppercase text-muted-foreground">{g}</h2>
          <ul className="mt-2 space-y-2">
            {list.map((t) => (
              <li key={t.id}>
                {t.id === BUILTIN.id ? (
                  <div className="flex items-center justify-between rounded-2xl border-2 border-border bg-card p-4"><span className="font-bold">{t.title}</span><span className="text-xs text-muted-foreground">Mission intégrée</span></div>
                ) : (
                  <Link to="/coach-theme/$id" params={{ id: t.id }} className="flex items-center justify-between rounded-2xl border-2 border-border bg-card p-4 hover:border-primary">
                    <span className="font-bold">{t.title}</span>
                    <span className={`rounded-full px-2 py-1 text-xs font-bold ${t.status === "published" ? "bg-success text-primary-foreground" : "bg-muted"}`}>{t.status === "published" ? "Publiée" : "Brouillon"}</span>
                  </Link>
                )}
                <DayGoals days={t.days} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

function DayGoals({ days }: { days: unknown }) {
  const list = Array.isArray(days) ? (days as { day: number; emoji?: string; titleFr?: string; goalFr?: string }[]) : [];
  if (!list.length) return null;
  return (
    <ol className="mt-1 space-y-1 px-4 pb-2 text-sm">
      {list.map((d) => (
        <li key={d.day}><b>Jour {d.day} {d.emoji} · {d.titleFr}</b>{d.goalFr && <span className="block text-muted-foreground">🎯 {d.goalFr}</span>}</li>
      ))}
    </ol>
  );
}

function Tracking() {
  const { data: themes } = useQuery({
    queryKey: ["coach-themes-days"],
    queryFn: async () => (await supabase.from("themes").select("id, days")).data ?? [],
  });
  const dayName = (themeId: string, day: number) => {
    const days = themeId === BUILTIN.id ? BUILTIN.days : ((themes ?? []).find((t) => t.id === themeId)?.days as { day: number; titleFr?: string }[] | undefined);
    return days?.find((d) => d.day === day)?.titleFr;
  };
  const { data, isLoading } = useQuery({
    queryKey: ["completions"],
    queryFn: async () => (await supabase.from("completions").select("*").order("created_at", { ascending: false }).limit(1000)).data ?? [],
  });
  const byName = new Map<string, NonNullable<typeof data>>();
  (data ?? []).forEach((c) => byName.set(c.student_name, [...(byName.get(c.student_name) ?? []), c]));
  if (isLoading) return <p className="mt-6 text-muted-foreground">Chargement…</p>;
  if (!byName.size) return <p className="mt-6 rounded-2xl bg-muted p-4">Aucune élève n'a encore terminé de jour.</p>;
  return (
    <section className="mt-6 space-y-4">
      {[...byName].map(([name, list]) => (
        <div key={name} className="rounded-2xl border-2 border-border bg-card p-4">
          <div className="flex items-baseline justify-between">
            <h3 className="font-display text-2xl">{name}</h3>
            <span className="text-xs text-muted-foreground">Dernière activité : {new Date(list[0]!.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
          </div>
          <MissionTotals list={list} />
          <table className="mt-3 w-full text-sm">
            <thead className="text-left text-muted-foreground"><tr><th>Mission</th><th>Jour</th><th>Score</th><th>Humeur avant → après</th><th>Date</th></tr></thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.id} className="border-t border-border">
                  <td className="py-1">{c.theme_title}</td><td>{c.day}{dayName(c.theme_id, c.day) ? ` · ${dayName(c.theme_id, c.day)}` : ""}</td>
                  <td className="font-bold">{c.score_max ? `${c.score}/${c.score_max}` : "—"}</td>
                  <td>{c.mood_before != null ? MOODS[c.mood_before] : "—"} → {c.mood_after != null ? MOODS[c.mood_after] : "—"}</td>
                  <td>{new Date(c.created_at).toLocaleDateString("fr-FR")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </section>
  );
}

function MissionTotals({ list }: { list: { theme_title: string; day: number; score: number | null; score_max: number | null }[] }) {
  const m = new Map<string, { ok: number; total: number; days: Set<number> }>();
  list.forEach((c) => { const t = m.get(c.theme_title) ?? { ok: 0, total: 0, days: new Set<number>() }; t.days.add(c.day); if (c.score_max) { t.ok += c.score ?? 0; t.total += c.score_max; } m.set(c.theme_title, t); });
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {[...m].map(([t, v]) => (
        <span key={t} className="rounded-xl bg-secondary px-3 py-2 text-sm text-secondary-foreground">
          <b>{t}</b> · {v.days.size}/5 jours · {v.total ? `⭐ ${v.ok}/${v.total} (${Math.round((100 * v.ok) / v.total)} %)` : "pas encore de score"}
        </span>
      ))}
    </div>
  );
}
