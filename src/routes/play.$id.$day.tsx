import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { themeQuery, type Theme } from "@/lib/themes";
import { recordCompletion, useProgress, useStudent } from "@/lib/progress";
import { ActivityView } from "@/components/Activities";
import type { Day } from "@/lib/mission";

export const Route = createFileRoute("/play/$id/$day")({
  head: ({ params }) => ({
    meta: [
      { title: `Jour ${params.day} — TipTop Go` },
      { name: "description", content: "Une séance de révision d'anglais de 5 à 7 minutes." },
      { property: "og:title", content: `Jour ${params.day} — TipTop Go` },
      { property: "og:description", content: "Une séance de révision d'anglais de 5 à 7 minutes." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PlayPage,
});

function PlayPage() {
  const { id, day } = Route.useParams();
  const { data: theme, isLoading } = useQuery(themeQuery(id));
  if (isLoading) return <main className="min-h-screen" />;
  const d = theme?.days.find((x) => String(x.day) === day);
  if (!theme || !d) return <main className="mx-auto max-w-md p-8 text-center"><p>Jour introuvable.</p><Link to="/" className="underline">Retour</Link></main>;
  return <DayPlayer theme={theme} day={d} />;
}

const MOODS = ["😰", "😕", "🙂", "😄"];

export function DayPlayer({ theme, day, preview }: { theme: Theme; day: Day; preview?: boolean }) {
  const [step, setStep] = useState(-1);
  const [moodBefore, setMoodBefore] = useState<number | null>(null);
  const [mood, setMood] = useState<number | null>(null);
  const { complete } = useProgress(theme.id);
  const { student } = useStudent();
  const nav = useNavigate();
  const total = day.activities.length;

  const finish = () => {
    if (preview) { setStep(-1); return; }
    complete(day.day, mood ?? 2);
    if (student) void recordCompletion({ student, themeId: theme.id, themeTitle: theme.titleFr, day: day.day, moodBefore, moodAfter: mood });
    nav({ to: "/mission/$id", params: { id: theme.id } });
  };

  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pb-16 pt-6">
      <div className="flex items-center gap-3">
        {preview ? <span className="rounded-full bg-secondary px-2 py-1 text-xs font-bold">Aperçu</span> :
          <Link to="/mission/$id" params={{ id: theme.id }} aria-label="Retour" className="rounded-full border-2 border-border p-2"><ArrowLeft className="size-4" /></Link>}
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${(Math.max(0, step) / total) * 100}%` }} />
        </div>
      </div>
      <div className="mt-8">
        {step === -1 && (
          <div className="space-y-5 text-center">
            <p className="text-7xl">{day.emoji}</p>
            <p className="text-sm font-bold uppercase text-muted-foreground">Jour {day.day}</p>
            <h1 className="font-display text-4xl">{day.titleFr}</h1>
            <p className="text-lg">🎯 {day.goalFr}</p>
            <p className="text-sm text-muted-foreground">Avant de commencer : comment tu te sens pour parler anglais aujourd'hui ?</p>
            <MoodPicker value={moodBefore} onChange={setMoodBefore} />
            <button onClick={() => setStep(0)} className="w-full rounded-2xl bg-primary py-4 text-lg font-bold text-primary-foreground">C'est parti !</button>
          </div>
        )}
        {step >= 0 && step < total && <ActivityView key={step} a={day.activities[step]!} onDone={() => setStep(step + 1)} />}
        {step === total && (
          <div className="space-y-5 text-center">
            <p className="text-7xl">🎉</p>
            <h1 className="font-display text-4xl">Well done!</h1>
            <p className="text-lg">Tu as terminé le jour {day.day}. Et maintenant, tu te sens comment pour parler ?</p>
            <MoodPicker value={mood} onChange={setMood} />
            <button onClick={finish} className="w-full rounded-2xl bg-primary py-4 text-lg font-bold text-primary-foreground">{preview ? "Revoir l'aperçu" : "Valider ma journée"}</button>
          </div>
        )}
      </div>
    </main>
  );
}

function MoodPicker({ value, onChange }: { value: number | null; onChange: (n: number) => void }) {
  return (
    <div className="flex justify-center gap-3">
      {MOODS.map((m, i) => (
        <button key={m} onClick={() => onChange(i)} className={`grid size-14 place-items-center rounded-2xl border-2 text-3xl transition ${value === i ? "scale-110 border-primary bg-card" : "border-border"}`}>{m}</button>
      ))}
    </div>
  );
}
