import { createFileRoute, Link } from "@tanstack/react-router";
import { Lock, Check } from "lucide-react";
import { DAYS, MISSION } from "@/lib/mission";
import { useProgress } from "@/lib/progress";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TipTop Go — L'anglais du collège, pas à pas" },
      { name: "description", content: "Missions hebdomadaires de 5 minutes pour réussir l'anglais en 5ème : expliqué en français, pratiqué en anglais." },
      { property: "og:title", content: "TipTop Go — L'anglais du collège, pas à pas" },
      { property: "og:description", content: "Expliqué en français, pratiqué en anglais. 5 jours, 5 minutes par jour." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Home,
});

function Home() {
  const { progress, reset } = useProgress();
  const nextDay = DAYS.find((d) => !progress.done.includes(d.day))?.day ?? 6;
  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pb-16 pt-8">
      <header className="flex items-center justify-between">
        <p className="font-display text-2xl">TipTop<span className="text-accent">Go!</span></p>
        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground">5ème · Trimestre 1</span>
      </header>

      <section className="mt-8 rounded-3xl bg-primary p-6 text-primary-foreground shadow-[var(--shadow-pop)]">
        <p className="text-sm font-bold uppercase tracking-widest opacity-80">Semaine {MISSION.week}</p>
        <h1 className="mt-1 font-display text-4xl leading-tight">{MISSION.nameFr}</h1>
        <p className="mt-3 opacity-90">{MISSION.pitchFr}</p>
        <div className="mt-5 flex gap-1.5">
          {DAYS.map((d) => <span key={d.day} className={`h-2 flex-1 rounded-full ${progress.done.includes(d.day) ? "bg-accent" : "bg-primary-foreground/25"}`} />)}
        </div>
        <p className="mt-2 text-sm opacity-80">{progress.done.length} / 5 jours réussis</p>
      </section>

      <ol className="mt-8 space-y-3">
        {DAYS.map((d) => {
          const done = progress.done.includes(d.day);
          const locked = d.day > nextDay;
          const inner = (
            <div className={`flex items-center gap-4 rounded-2xl border-2 p-4 transition ${d.day === nextDay ? "border-primary bg-card shadow-[var(--shadow-pop)]" : "border-border bg-card"} ${locked ? "opacity-50" : "hover:-translate-y-0.5"}`}>
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-muted text-2xl">{d.emoji}</span>
              <div className="flex-1">
                <p className="text-xs font-bold uppercase text-muted-foreground">Jour {d.day} · {d.source}</p>
                <p className="font-bold">{d.titleFr}</p>
                <p className="text-sm italic text-muted-foreground">{d.title}</p>
              </div>
              {done ? <Check className="text-success" /> : locked ? <Lock className="size-4 text-muted-foreground" /> : null}
            </div>
          );
          return <li key={d.day}>{locked ? inner : <Link to="/day/$day" params={{ day: String(d.day) }}>{inner}</Link>}</li>;
        })}
      </ol>

      {nextDay > 5 && <p className="mt-6 rounded-2xl bg-accent p-4 text-center font-bold text-accent-foreground">🏆 Mission accomplie ! Montre ça à ton coach.</p>}
      {progress.done.length > 0 && <button onClick={reset} className="mt-8 w-full text-sm text-muted-foreground underline">Recommencer la semaine</button>}
    </main>
  );
}
