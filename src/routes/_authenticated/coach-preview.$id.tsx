import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft, Eye } from "lucide-react";
import { themeQuery } from "@/lib/themes";
import { DayPlayer } from "@/components/DayPlayer";

export const Route = createFileRoute("/_authenticated/coach-preview/$id")({
  head: () => ({ meta: [{ title: "Aperçu élève — Coach TipTop English" }, { name: "description", content: "Voir la mission comme les élèves avant publication." }, { property: "og:title", content: "Aperçu élève — Coach TipTop English" }, { property: "og:description", content: "Voir la mission comme les élèves avant publication." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: PreviewPage,
});

function PreviewPage() {
  const { id } = Route.useParams();
  const { data: theme, isLoading } = useQuery(themeQuery(id));
  const [day, setDay] = useState<number | null>(null);
  if (isLoading) return <main className="min-h-screen" />;
  if (!theme) return <main className="mx-auto max-w-md p-8 text-center"><p>Mission introuvable.</p><Link to="/coach" className="underline">Retour</Link></main>;
  const d = theme.days.find((x) => x.day === day);
  const banner = <p className="flex items-center gap-2 bg-secondary px-4 py-2 text-sm font-bold text-secondary-foreground"><Eye className="size-4" /> Aperçu coach — rien n'est enregistré, tous les jours sont ouverts.</p>;
  if (d) return (<div>{banner}<div className="mx-auto max-w-md px-5 pt-4"><button onClick={() => setDay(null)} className="flex items-center gap-1 text-sm font-bold"><ArrowLeft className="size-4" /> Liste des jours</button></div><DayPlayer key={d.day} theme={theme} day={d} preview onExit={() => { setDay(null); window.scrollTo(0, 0); }} /></div>);
  return (
    <div>{banner}
    <main className="mx-auto min-h-screen max-w-md px-5 pb-16 pt-6">
      <Link to="/coach" aria-label="Retour à la bibliothèque" className="inline-flex rounded-full border-2 border-border p-2"><ArrowLeft className="size-4" /></Link>
      <section className="mt-6 rounded-3xl bg-primary p-6 text-primary-foreground shadow-[var(--shadow-pop)]">
        <p className="text-sm font-bold uppercase tracking-widest opacity-80">{theme.grade} · Trimestre {theme.term}</p>
        <h1 className="mt-1 font-display text-4xl leading-tight">{theme.titleFr}</h1>
        {theme.pitchFr && <p className="mt-3 opacity-90">{theme.pitchFr}</p>}
      </section>
      <ol className="mt-8 space-y-3">
        {theme.days.map((x) => (
          <li key={x.day}><button onClick={() => setDay(x.day)} className="flex w-full items-center gap-4 rounded-2xl border-2 border-border bg-card p-4 text-left hover:border-primary">
            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-muted text-2xl">{x.emoji}</span>
            <div className="flex-1">
              <p className="text-xs font-bold uppercase text-muted-foreground">Jour {x.day}</p>
              <p className="font-bold">{x.titleFr}</p>
              <p className="text-sm italic text-muted-foreground">{x.title}</p>
              {x.goalFr && <p className="mt-1 text-sm">🎯 {x.goalFr}</p>}
            </div>
          </button></li>
        ))}
      </ol>
    </main></div>
  );
}
