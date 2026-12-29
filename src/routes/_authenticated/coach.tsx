import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Fragment, useState } from "react";
import { Plus, LogOut, Lightbulb, Trash2, Eye, KeyRound } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { Logo } from "@/components/Logo";
import { resetStudentCode, listStudentCodes } from "@/lib/student.functions";
import { nameKey } from "@/lib/student-pin";
import { listBonusRecipients } from "@/lib/coach.functions";
import { supabase } from "@/integrations/supabase/client";
import { BUILTIN } from "@/lib/themes";
import { groupByMission } from "@/lib/coach-results";

export const Route = createFileRoute("/_authenticated/coach")({
  head: () => ({ meta: [{ title: "Ma bibliothèque — Coach TipTop English" }, { name: "description", content: "Missions et suivi des élèves." }, { property: "og:title", content: "Coach TipTop English" }, { property: "og:description", content: "Missions et suivi des élèves." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: CoachHome,
});

const MOODS = ["😰", "😕", "🙂", "😄"];

function CoachHome() {
  const [tab, setTab] = useState<"lib" | "suivi" | "oral">("lib");
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-5 pb-16 pt-8">
      <header className="flex items-center justify-between">
        <p><Logo size="text-2xl" beta={false} /> <span className="text-base text-muted-foreground">· Coach</span></p>
        <div className="flex items-center gap-3">
          <Link to="/" className="rounded-full bg-secondary px-3 py-1.5 text-xs font-bold text-secondary-foreground">Espace élève</Link>
          <button onClick={() => supabase.auth.signOut().then(() => location.assign("/"))} className="flex items-center gap-1 text-sm text-muted-foreground"><LogOut className="size-4" /> Déconnexion</button>
        </div>
      </header>
      <div className="mt-6 flex flex-wrap gap-2">
        {([["lib", "Ma bibliothèque"], ["suivi", "Qui a fait quoi"], ["oral", "Exercices oraux"]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`rounded-full px-4 py-2 font-bold ${tab === k ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{l}</button>
        ))}
      </div>
      {tab === "lib" ? <Library /> : tab === "suivi" ? <Tracking /> : <Oral />}
    </main>
  );
}

function Library() {
  const { data, isLoading } = useQuery({
    queryKey: ["coach-themes"],
    queryFn: async () => (await supabase.from("themes").select("id, grade, term, title, status, created_at, days, assigned_to, plan_name").order("grade").order("term").order("created_at")).data ?? [],
  });
  const qc = useQueryClient();
  const recipients = useQuery({ queryKey: ["bonus-recipients"], queryFn: () => listBonusRecipients() });
  const [filter, setFilter] = useState<"all" | "draft" | "published">("all");
  const setStatus = async (id: string, status: "draft" | "published") => {
    const selected = data?.find((t) => t.id === id);
    if (status === "published" && selected?.plan_name && !selected.assigned_to) { alert("Choisis le destinataire dans la mission avant de publier."); return; }
    const student = selected?.plan_name
      ? recipients.data?.find((r) => r.id === selected.assigned_to)?.name ?? "l’élève choisi"
      : null;
    const warning = status === "published"
      ? student
        ? `Publier ce bonus ? ${student} sera la seule personne à le voir, après avoir saisi son code secret.`
        : "Publier ? Les élèves verront cette mission tout de suite."
      : student
        ? `Retirer ce bonus ? ${student} ne le verra plus.`
        : "Retirer ? Les élèves ne la verront plus.";
    if (!confirm(warning)) return;
    const { error } = await supabase.from("themes").update({ status, updated_at: new Date().toISOString() }).eq("id", id);
    if (error) alert("Impossible de changer le statut."); else qc.invalidateQueries({ queryKey: ["coach-themes"] });
  };
  const all = [{ id: BUILTIN.id, grade: BUILTIN.grade, term: BUILTIN.term, title: BUILTIN.titleFr, status: "intégrée", assigned_to:null, plan_name:null, days: BUILTIN.days as unknown }, ...(data ?? [])];
  const rows = all.filter((r) => filter === "all" || (r.id === BUILTIN.id ? filter === "published" : r.status === filter));
  const groups = new Map<string, typeof rows>();
  rows.forEach((r) => { const k = `${r.grade} · Trimestre ${r.term}`; groups.set(k, [...(groups.get(k) ?? []), r]); });
  return (
    <section className="mt-6">
      <Link to="/coach-import" className="flex items-center justify-center gap-2 rounded-2xl bg-accent py-4 font-bold text-accent-foreground"><Plus /> Importer des fiches de cours</Link>
      <div className="mt-4 flex gap-2" role="group" aria-label="Filtrer par statut">
        {([["all", "Tous"], ["draft", "Brouillons"], ["published", "Publiées"]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setFilter(k)} aria-pressed={filter === k} className={`rounded-full px-4 py-2 text-sm font-bold ${filter === k ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{l}</button>
        ))}
      </div>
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
                    <span className="font-bold">{t.title}{t.plan_name && <span className="block text-xs text-primary">{t.plan_name} · Bonus</span>}</span>
                    <span className={`rounded-full px-2 py-1 text-xs font-bold ${t.status === "published" ? "bg-success text-primary-foreground" : "bg-muted"}`}>{t.status === "published" ? "Publiée" : "Brouillon"}</span>
                  </Link>
                )}
                <Link to="/coach-preview/$id" params={{ id: t.id }} className="mt-2 ml-4 inline-flex items-center gap-1 rounded-xl border-2 border-border px-3 py-1 text-sm font-bold"><Eye className="size-4" /> Aperçu élève</Link>
                {t.id !== BUILTIN.id && (
                  <button onClick={() => setStatus(t.id, t.status === "published" ? "draft" : "published")} className={`mt-2 ml-4 rounded-xl px-3 py-1.5 text-sm font-bold ${t.status === "published" ? "bg-muted" : "bg-primary text-primary-foreground"}`}>
                    {t.status === "published"
                      ? t.plan_name ? "Retirer ce bonus (brouillon)" : "Retirer (brouillon)"
                      : t.plan_name ? "Publier ce bonus" : "Publier pour les élèves"}
                  </button>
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
  const qc = useQueryClient();
  const del = async (label: string, ids: string[]) => {
    if (!confirm(`Supprimer ${label} ? Cette action est définitive.`)) return;
    const { error } = await supabase.from("completions").delete().in("id", ids);
    if (error) alert("La suppression a échoué, réessaie.");
    void qc.invalidateQueries({ queryKey: ["completions"] });
  };
  const resetFn = useServerFn(resetStudentCode);
  const resetCode = async (name: string) => {
    if (!confirm(`Réinitialiser le code secret de ${name} ? Ses résultats sont conservés ; elle choisira un nouveau code à sa prochaine visite.`)) return;
    try {
      const r = await resetFn({ data: { name } });
      alert(r.found ? `Code de ${name} réinitialisé. Un nouveau code sera choisi à la prochaine visite.` : `${name} n'a pas de code enregistré : il n'y a rien à réinitialiser.`);
    } catch { alert("La réinitialisation a échoué : le code n'a pas été modifié. Réessaie."); }
    void qc.invalidateQueries({ queryKey: ["student-codes"] });
  };
  const codesFn = useServerFn(listStudentCodes);
  const codes = useQuery({ queryKey: ["student-codes"], queryFn: () => codesFn() });
  const hasCode = (name: string) => codes.data?.find((c) => c.nameKey === nameKey(name))?.hasCode ?? false;
  const { data: themes } = useQuery({
    queryKey: ["coach-themes-days"],
    queryFn: async () => (await supabase.from("themes").select("id, days, assigned_to, plan_name")).data ?? [],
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
          <div className="flex flex-wrap items-baseline gap-2">
            <h3 className="font-display text-2xl">{name}</h3>
            {codes.data && <span className={`rounded-full px-2 py-1 text-xs font-bold ${hasCode(name) ? "bg-secondary text-secondary-foreground" : "bg-muted text-muted-foreground"}`}>{hasCode(name) ? "Code actif" : "Pas encore de code"}</span>}
            <Link to="/coach-student/$id" params={{ id: list[0]!.device_id }} className="ml-auto flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground"><Eye className="size-3" />Voir comme l’élève</Link>
            <button onClick={() => resetCode(name)} title="L'élève choisira un nouveau code à sa prochaine visite" className="flex items-center gap-1 rounded-full border-2 border-border px-3 py-1 text-xs font-bold text-muted-foreground"><KeyRound className="size-3" />Réinitialiser le code</button>
            <button onClick={() => del(`tous les résultats de ${name}`, list.map((c) => c.id))} className="mr-3 flex items-center gap-1 rounded-full border-2 border-border px-3 py-1 text-xs font-bold text-muted-foreground"><Trash2 className="size-3" />Tout supprimer</button>
            <span className="text-xs text-muted-foreground">Dernière activité : {new Date(list[0]!.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
          </div>
          {[...groupByMission(list)].map(([themeId, missionList]) => (
            <section key={themeId} aria-label={missionList[0]?.theme_title ?? "Mission"} className="mt-4">
              <MissionTotals list={missionList} themes={themes ?? []} />
              <div className="mt-3 overflow-x-auto">
          <table className="w-full table-fixed text-xs sm:text-sm">
            <thead className="text-left text-muted-foreground"><tr><th className="hidden w-[14%] lg:table-cell">Mission</th><th className="w-[30%] lg:w-[22%]">Jour</th><th className="w-[12%] lg:w-[8%]">Score</th><th className="hidden w-[12%] lg:table-cell">Humeur avant → après</th><th className="w-[18%] lg:w-[14%]">Date</th><th className="w-[34%] px-2 lg:w-[24%]">Retour de l’élève</th><th className="w-[6%]"></th></tr></thead>
            <tbody>
              {missionList.map((c) => (
                <Fragment key={c.id}><tr className="border-t border-border">
                  <td className="hidden break-words py-2 pr-2 align-top lg:table-cell">{c.theme_title}{themes?.find(t=>t.id===c.theme_id)?.plan_name && " · Bonus"}</td><td className="break-words py-2 pr-2 align-top"><span className="mb-1 block text-xs text-muted-foreground lg:hidden">{c.theme_title}{themes?.find(t=>t.id===c.theme_id)?.plan_name && " · Bonus"}</span>{c.day}{dayName(c.theme_id, c.day) ? ` · ${dayName(c.theme_id, c.day)}` : ""}</td>
                  <td className="py-2 align-top"><span className="font-bold">{c.score_max ? `${c.score}/${c.score_max}` : "—"}</span><span className="mt-1 block text-xs lg:hidden">{c.mood_before != null ? MOODS[c.mood_before] : "—"} → {c.mood_after != null ? MOODS[c.mood_after] : "—"}</span></td>
                  <td className="hidden py-2 align-top lg:table-cell">{c.mood_before != null ? MOODS[c.mood_before] : "—"} → {c.mood_after != null ? MOODS[c.mood_after] : "—"}</td>
                  <td className="break-words py-2 align-top">{new Date(c.created_at).toLocaleDateString("fr-FR")}</td>
                  <td className="whitespace-pre-wrap break-words px-2 py-2 align-top">{c.feedback?.trim() || <span className="text-muted-foreground">—</span>}</td>
                  <td><button onClick={() => del(`ce résultat (jour ${c.day})`, [c.id])} aria-label="Supprimer ce résultat" className="p-1 text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button></td>
                </tr>
                {Array.isArray(c.mistakes) && c.mistakes.length > 0 && (
                  <tr><td colSpan={7} className="pb-2">
                    <details className="rounded-xl bg-muted px-3 py-2">
                      <summary className="cursor-pointer font-semibold"><span className="inline-flex items-center gap-1"><Lightbulb className="size-4 text-accent" /> {c.mistakes.length} point{c.mistakes.length > 1 ? "s" : ""} à retravailler — voir le détail</span></summary>
                      <ul className="mt-2 space-y-1">
                        {(c.mistakes as { q: string; expected: string; given: string }[]).map((m, k) => (
                          <li key={k}><span className="text-muted-foreground">{m.q}</span><br />Réponse : <span className="text-muted-foreground line-through">{m.given || "—"}</span> → attendu : <b className="text-success">{m.expected}</b></li>
                        ))}
                      </ul>
                    </details>
                  </td></tr>
                )}
                </Fragment>
              ))}
            </tbody>
          </table>
              </div>
            </section>
          ))}
        </div>
      ))}
    </section>
  );
}

function MissionTotals({ list, themes }: { list: { theme_id: string; theme_title: string; day: number; score: number | null; score_max: number | null }[]; themes: { id: string; days: unknown }[] }) {
  const m = new Map<string, { ok: number; total: number; days: Set<number> }>();
  list.forEach((c) => { const t = m.get(c.theme_id) ?? { ok: 0, total: 0, days: new Set<number>() }; t.days.add(c.day); if (c.score_max) { t.ok += c.score ?? 0; t.total += c.score_max; } m.set(c.theme_id, t); });
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {[...m].map(([t, v]) => (
        <span key={t} className="rounded-xl bg-secondary px-3 py-2 text-sm text-secondary-foreground">
          <b>{list.find(c => c.theme_id === t)?.theme_title}</b> · {v.days.size}{(() => { const days = t === BUILTIN.id ? BUILTIN.days : themes.find(x => x.id === t)?.days; return Array.isArray(days) ? `/${days.length}` : ""; })()} jours · {v.total ? `⭐ ${v.ok}/${v.total} (${Math.round((100 * v.ok) / v.total)} %)` : "pas encore de score"}
        </span>
      ))}
    </div>
  );
}

function Oral() {
  const qc = useQueryClient();
  const bonusThemes=useQuery({queryKey:["coach-bonus-labels"],queryFn:async()=>(await supabase.from("themes").select("id,assigned_to,plan_name")).data??[]});
  const { data, isLoading } = useQuery({
    queryKey: ["recordings"],
    queryFn: async () => {
      const rows = (await supabase.from("recordings").select("*").order("created_at", { ascending: false }).limit(300)).data ?? [];
      const signed = rows.length ? (await supabase.storage.from("recordings").createSignedUrls(rows.map((r) => r.path), 3600)).data ?? [] : [];
      return rows.map((r, i) => ({ ...r, url: signed[i]?.signedUrl ?? null }));
    },
  });
  const [busy, setBusy] = useState(false);
  const del = async (r: { id: string; path: string; student_name: string; day: number }) => {
    if (!confirm(`Supprimer l'enregistrement de ${r.student_name} (jour ${r.day}) ? Cette action est définitive.`)) return;
    setBusy(true);
    await supabase.storage.from("recordings").remove([r.path]);
    const { error } = await supabase.from("recordings").delete().eq("id", r.id);
    setBusy(false);
    if (error) alert("La suppression a échoué, réessaie.");
    void qc.invalidateQueries({ queryKey: ["recordings"] });
  };
  if (isLoading) return <p className="mt-6 text-muted-foreground">Chargement…</p>;
  if (!data?.length) return <p className="mt-6 rounded-2xl bg-muted p-4">Aucun enregistrement pour l'instant.</p>;
  const byName = new Map<string, NonNullable<typeof data>>();
  data.forEach((r) => byName.set(r.student_name, [...(byName.get(r.student_name) ?? []), r]));
  return (
    <section className="mt-6 space-y-4">
      <h2 className="font-display text-2xl">Exercices oraux</h2>
      {[...byName].map(([name, list]) => (
        <details key={name} open className="rounded-2xl border-2 border-border bg-card p-4">
          <summary className="cursor-pointer">
            <span className="ml-2 inline-flex max-w-full flex-wrap items-baseline gap-x-4 gap-y-1 align-middle">
              <h3 className="break-words font-display text-2xl">{name}</h3>
              <span className="text-sm font-semibold">{list.length} enregistrement{list.length > 1 ? "s" : ""}</span>
              <span className="text-xs text-muted-foreground">Dernier enregistrement : {new Date(list[0]?.created_at ?? "").toLocaleDateString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
            </span>
          </summary>
          {[...groupByDate(list)].map(([date, dayList]) => (
          <div key={date} className="mt-4">
          <h4 className="rounded-xl bg-secondary px-3 py-1.5 text-sm font-bold text-secondary-foreground">📅 {date} · {dayList.length} enregistrement{dayList.length > 1 ? "s" : ""}</h4>
          <div className="overflow-x-auto">
          <table className="mt-2 w-full min-w-[640px] text-sm">
            <thead className="text-left text-muted-foreground"><tr><th className="w-1/2 pb-2">Enregistrement</th><th className="pb-2">Commentaire de la coach</th><th className="pb-2"></th></tr></thead>
            <tbody>
              {dayList.map((r) => (
                <tr key={r.id} className="border-t border-border align-top">
                  <td className="space-y-1 py-3 pr-3">
                    <p className="text-muted-foreground">{new Date(r.created_at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</p>
                    <p><b>{r.theme_title}</b>{bonusThemes.data?.find(t=>t.id===r.theme_id)?.assigned_to && <span className="ml-2 rounded-full bg-secondary px-2 py-1 text-xs">Bonus</span>} · Jour {r.day}{r.day_title ? ` · ${r.day_title}` : ""}</p>
                    <p>🇫🇷 {r.prompt_fr}</p>
                    <p className="text-muted-foreground">Modèle : « {r.model} »</p>
                    {r.url ? <audio controls preload="none" src={r.url} className="w-full" /> : <p className="text-destructive">Fichier introuvable</p>}
                  </td>
                  <td className="py-3"><Comment id={r.id} initial={r.coach_comment ?? ""} onSaved={() => qc.invalidateQueries({ queryKey: ["recordings"] })} /></td>
                  <td className="py-3 text-right">
                    <button onClick={() => del(r)} disabled={busy} aria-label="Supprimer cet enregistrement" title="Supprimer cet enregistrement" className="p-1 text-muted-foreground hover:text-destructive disabled:opacity-40"><Trash2 className="size-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
          </div>
          ))}
        </details>
      ))}
    </section>
  );
}

function groupByDate<T extends { created_at: string }>(list: T[]) {
  const m = new Map<string, T[]>();
  list.forEach((r) => {
    const k = new Date(r.created_at).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    m.set(k, [...(m.get(k) ?? []), r]);
  });
  return m;
}

function Comment({ id, initial, onSaved }: { id: string; initial: string; onSaved: () => void }) {
  const [text, setText] = useState(initial);
  const [state, setState] = useState<"" | "saving" | "saved" | "error">("");
  const save = async (value: string) => {
    setState("saving");
    const { error } = await supabase.from("recordings").update({ coach_comment: value.trim() || null }).eq("id", id);
    setState(error ? "error" : "saved");
    if (!error) onSaved();
  };
  return (
    <div className="space-y-2">
      <textarea value={text} onChange={(e) => { setText(e.target.value); setState(""); }} rows={4} placeholder="Ton commentaire (prononciation, progrès, à retravailler…)" className="w-full rounded-xl border-2 border-border bg-card p-2" />
      <div className="flex items-center gap-2">
        <button onClick={() => save(text)} disabled={state === "saving"} className="rounded-full bg-primary px-4 py-1.5 font-bold text-primary-foreground">Enregistrer</button>
        <button onClick={() => { setText(""); void save(""); }} disabled={state === "saving"} className="rounded-full border-2 border-border px-4 py-1.5 font-bold">Effacer</button>
        <span className="text-xs text-muted-foreground">{state === "saving" ? "…" : state === "saved" ? "✓ Enregistré" : state === "error" ? "Erreur, réessaie" : ""}</span>
      </div>
    </div>
  );
}
