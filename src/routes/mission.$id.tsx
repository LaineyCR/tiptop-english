import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Check, Lock } from "lucide-react";
import { themeQuery } from "@/lib/themes";
import { useStudent, useProgress } from "@/lib/progress";

export const Route = createFileRoute("/mission/$id")({
  head: () => ({
    meta: [
      { title: "Ma mission de la semaine — TipTop English" },
      { name: "description", content: "Des séances courtes de révision d'anglais, adaptées au contenu de ta mission." },
      { property: "og:title", content: "Ma mission de la semaine — TipTop English" },
      { property: "og:description", content: "Des séances courtes de révision d'anglais, adaptées au contenu de ta mission." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MissionPage,
});

function MissionPage() {
  const { id } = Route.useParams();
  const {student}=useStudent();
  const { data: theme, isLoading } = useQuery({...themeQuery(id,student?.token),enabled:student!==undefined});
  const { progress, reset } = useProgress(id);
  if (isLoading) return <main className="min-h-screen" />;
  if (!theme) return <main className="mx-auto max-w-md p-8 text-center"><p>Mission introuvable.</p><Link to="/" className="underline">Retour</Link></main>;
  const total = theme.days.length;
  const nextDay = theme.days.find((d) => !progress.done.includes(d.day))?.day ?? total + 1;
  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pb-16 pt-6">
      <Link to="/" aria-label="Retour" className="inline-flex rounded-full border-2 border-border p-2"><ArrowLeft className="size-4" /></Link>
      <section className="mt-6 rounded-3xl bg-primary p-6 text-primary-foreground shadow-[var(--shadow-pop)]">
        <p className="text-sm font-bold uppercase tracking-widest opacity-80">{theme.grade} · Trimestre {theme.term}</p>
        <h1 className="mt-1 font-display text-4xl leading-tight">{theme.titleFr}</h1>
        {theme.pitchFr && <p className="mt-3 opacity-90">{theme.pitchFr}</p>}
        <div className="mt-5 flex gap-1.5">
          {theme.days.map((d) => <span key={d.day} className={`h-2 flex-1 rounded-full ${progress.done.includes(d.day) ? "bg-accent" : "bg-primary-foreground/25"}`} />)}
        </div>
        <p className="mt-2 text-sm opacity-80">{progress.done.length} / {total} jours réussis</p>
      </section>
      <ol className="mt-8 space-y-3">
        {theme.days.map((d) => {
          const done = progress.done.includes(d.day);
          const locked = d.day > nextDay;
          const inner = (
            <div className={`flex items-center gap-4 rounded-2xl border-2 p-4 transition ${d.day === nextDay ? "border-primary bg-card shadow-[var(--shadow-pop)]" : "border-border bg-card"} ${locked ? "opacity-50" : "hover:-translate-y-0.5"}`}>
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-muted text-2xl">{d.emoji}</span>
              <div className="flex-1">
                <p className="text-xs font-bold uppercase text-muted-foreground">Jour {d.day}{d.source ? ` · ${d.source}` : ""}</p>
                <p className="font-bold">{d.titleFr}</p>
                <p className="text-sm italic text-muted-foreground">{d.title}</p>
                {d.goalFr && <p className="mt-1 text-sm">🎯 {d.goalFr}</p>}
              </div>
              {done ? <Check className="text-success" /> : locked ? <Lock className="size-4 text-muted-foreground" /> : null}
            </div>
          );
          return <li key={d.day}>{locked ? inner : <Link to="/play/$id/$day" params={{ id, day: String(d.day) }}>{inner}</Link>}</li>;
        })}
      </ol>
      {nextDay > total && <p className="mt-6 rounded-2xl bg-accent p-4 text-center font-bold text-accent-foreground">🏆 Mission accomplie ! Montre ça à ta coach.</p>}
      {progress.done.length > 0 && <button onClick={reset} className="mt-8 w-full text-sm text-muted-foreground underline">Recommencer la mission</button>}
    </main>
  );
}
