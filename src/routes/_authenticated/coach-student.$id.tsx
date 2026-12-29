import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { ArrowLeft, Check, ChevronRight, Eye, Lock } from "lucide-react";
import { getStudentView } from "@/lib/coach.functions";
import { BUILTIN, GRADES, toTheme, type Theme } from "@/lib/themes";
import { dayStates } from "@/lib/student-view";
import { Logo } from "@/components/Logo";

export const Route = createFileRoute("/_authenticated/coach-student/$id")({
  head: () => ({ meta: [{ title: "Vue d'un élève — Coach TipTop English" }, { name: "description", content: "Voir les missions et la progression d'un élève, en lecture seule." }, { property: "og:title", content: "Vue d'un élève — Coach TipTop English" }, { property: "og:description", content: "Voir les missions et la progression d'un élève, en lecture seule." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: StudentViewPage,
});

function StudentViewPage() {
  const { id } = Route.useParams();
  const fetchView = useServerFn(getStudentView);
  const { data, isLoading, isError } = useQuery({ queryKey: ["student-view", id], queryFn: () => fetchView({ data: { historyId: id } }) });
  const [pick, setPick] = useState<{ grade: string; term: number } | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  if (isLoading) return <main className="min-h-screen" />;
  if (isError || !data) return <main className="mx-auto max-w-md p-8 text-center"><p>{isError ? "Cette vue n'a pas pu être chargée." : "Élève introuvable."}</p><Link to="/coach" className="underline">Retour à l'espace coach</Link></main>;
  const shared = [BUILTIN, ...data.shared.map(toTheme)];
  const bonuses = data.bonuses.map(toTheme);
  const last = [...shared, ...bonuses].find((t) => t.id === data.lastThemeId) ?? BUILTIN;
  const { grade, term } = pick ?? { grade: last.grade, term: last.term };
  const themes = shared.filter((t) => t.grade === grade && t.term === term);
  const banner = <p className="flex items-center gap-2 bg-secondary px-4 py-2 text-sm font-bold text-secondary-foreground"><Eye className="size-4 shrink-0" /> Vue de {data.name} — lecture seule, rien n'est enregistré ni modifié.</p>;
  const mission = [...shared, ...bonuses].find((t) => t.id === open);
  if (mission) return <div>{banner}<MissionView theme={mission} done={data.done[mission.id] ?? []} onBack={() => setOpen(null)} /></div>;
  const count = (t: Theme) => `${(data.done[t.id] ?? []).filter((d) => t.days.some((x) => x.day === d)).length} / ${t.days.length} jours réussis`;
  return (
    <div>{banner}
      <main className="mx-auto min-h-screen max-w-md px-5 pb-16 pt-6">
        <Link to="/coach" className="inline-flex items-center gap-1 text-sm font-bold"><ArrowLeft className="size-4" /> Espace coach</Link>
        <header className="mt-6 flex items-center justify-between"><Logo size="text-2xl" /><span className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground">{grade} · Trimestre {term}</span></header>
        <div className="mt-4 rounded-2xl bg-muted p-3 text-sm">
          <p className="font-bold">Classe et trimestre choisis par l'élève</p>
          <p className="text-muted-foreground">Ce choix reste sur son appareil ; par défaut, celui de sa dernière mission.</p>
          <div className="mt-2 flex gap-2" role="group" aria-label="Classe">{GRADES.map((g) => <button key={g} onClick={() => setPick({ grade: g, term })} aria-pressed={grade === g} className={`flex-1 rounded-xl border-2 py-1.5 font-bold ${grade === g ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"}`}>{g}</button>)}</div>
          <div className="mt-2 flex gap-2" role="group" aria-label="Trimestre">{[1, 2, 3].map((t) => <button key={t} onClick={() => setPick({ grade, term: t })} aria-pressed={term === t} className={`flex-1 rounded-xl border-2 py-1.5 font-bold ${term === t ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"}`}>T{t}</button>)}</div>
        </div>
        <h1 className="mt-8 font-display text-4xl">Hello {data.name} !</h1>
        <p className="mt-1 text-muted-foreground">Choisis une mission pour réviser ce que tu as vu en classe.</p>
        {!!bonuses.length && (
          <section className="mt-6 rounded-2xl border-2 border-primary bg-secondary p-4">
            <h2 className="font-display text-2xl">⭐ Tes missions bonus</h2>
            {!data.hasCode && <p className="mt-1 text-sm">{data.name} n'a pas encore de code secret : ces bonus apparaîtront dès que le code sera créé.</p>}
            {bonuses.map((t) => <button key={t.id} onClick={() => setOpen(t.id)} className="mt-3 block w-full rounded-xl bg-card p-3 text-left font-bold">{t.titleFr}<span className="block text-xs font-normal">{t.days.length} jours · Pour toi · {count(t)}</span></button>)}
          </section>
        )}
        <ol className="mt-6 space-y-3">
          {themes.map((t) => (
            <li key={t.id}>
              <button onClick={() => setOpen(t.id)} className="flex w-full items-center gap-4 rounded-2xl border-2 border-border bg-card p-4 text-left hover:border-primary">
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-muted text-2xl">{t.days[0]?.emoji ?? "📘"}</span>
                <span className="min-w-0 flex-1"><span className="block font-bold">{t.titleFr}</span><span className="block text-sm text-muted-foreground">{t.days.length} jours · {count(t)}</span></span>
                <ChevronRight className="shrink-0 text-muted-foreground" />
              </button>
            </li>
          ))}
        </ol>
        {themes.length === 0 && (
          <div className="mt-6 rounded-3xl border-2 border-dashed border-border bg-muted p-6 text-center">
            <p className="text-5xl">🚧</p>
            <p className="mt-3 font-display text-2xl">Work in progress</p>
            <p className="mt-2">Les missions de la {grade} · Trimestre {term} arrivent bientôt. Ta coach les prépare ! ✨</p>
          </div>
        )}
      </main>
    </div>
  );
}

function MissionView({ theme, done, onBack }: { theme: Theme; done: number[]; onBack: () => void }) {
  const states = dayStates(theme.days, done);
  const ok = states.filter((s) => s.state === "done").length;
  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pb-16 pt-6">
      <button onClick={onBack} className="inline-flex items-center gap-1 text-sm font-bold"><ArrowLeft className="size-4" /> Liste des missions</button>
      <section className="mt-6 rounded-3xl bg-primary p-6 text-primary-foreground shadow-[var(--shadow-pop)]">
        <p className="text-sm font-bold uppercase tracking-widest opacity-80">{theme.grade} · Trimestre {theme.term}{theme.planName ? " · Bonus" : ""}</p>
        <h1 className="mt-1 font-display text-4xl leading-tight">{theme.titleFr}</h1>
        {theme.pitchFr && <p className="mt-3 opacity-90">{theme.pitchFr}</p>}
        <div className="mt-5 flex gap-1.5">{states.map((s) => <span key={s.day} className={`h-2 flex-1 rounded-full ${s.state === "done" ? "bg-accent" : "bg-primary-foreground/25"}`} />)}</div>
        <p className="mt-2 text-sm opacity-80">{ok} / {theme.days.length} jours réussis</p>
      </section>
      <ol className="mt-8 space-y-3">
        {theme.days.map((d, i) => {
          const state = states[i]?.state ?? "locked";
          return (
            <li key={d.day} className={`flex items-center gap-4 rounded-2xl border-2 bg-card p-4 ${state === "next" ? "border-primary shadow-[var(--shadow-pop)]" : "border-border"} ${state === "locked" ? "opacity-50" : ""}`}>
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-muted text-2xl">{d.emoji}</span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold uppercase text-muted-foreground">Jour {d.day} · {state === "done" ? "Réussi" : state === "next" ? "Ouvert, à faire" : "Verrouillé"}</p>
                <p className="font-bold">{d.titleFr}</p>
                {d.goalFr && <p className="mt-1 text-sm">🎯 {d.goalFr}</p>}
              </div>
              {state === "done" ? <Check className="shrink-0 text-success" aria-label="Réussi" /> : state === "locked" ? <Lock className="size-4 shrink-0 text-muted-foreground" aria-label="Verrouillé" /> : null}
            </li>
          );
        })}
      </ol>
      {ok === theme.days.length && <p className="mt-6 rounded-2xl bg-accent p-4 text-center font-bold text-accent-foreground">🏆 Mission accomplie ! Montre ça à ta coach.</p>}
      <Link to="/coach-preview/$id" params={{ id: theme.id }} className="mt-6 flex items-center justify-center gap-2 rounded-2xl border-2 border-border py-3 font-bold"><Eye className="size-4" /> Ouvrir les exercices (aperçu)</Link>
    </main>
  );
}
