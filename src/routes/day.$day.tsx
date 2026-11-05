import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { DAYS } from "@/lib/mission";
import { useProgress } from "@/lib/progress";
import { ActivityView } from "@/components/Activities";

export const Route = createFileRoute("/day/$day")({
  loader: ({ params }) => {
    const d = DAYS.find((x) => String(x.day) === params.day);
    if (!d) throw notFound();
    return d;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `Jour ${loaderData?.day} : ${loaderData?.titleFr} — TipTop Go` },
      { name: "description", content: loaderData?.goalFr ?? "" },
      { property: "og:title", content: `${loaderData?.titleFr} — TipTop Go` },
      { property: "og:description", content: loaderData?.goalFr ?? "" },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DayPage,
});

const MOODS = ["😰", "😕", "🙂", "😄"];

function DayPage() {
  const day = Route.useLoaderData();
  const [step, setStep] = useState(-1);
  const [mood, setMood] = useState<number | null>(null);
  const { complete } = useProgress();
  const nav = useNavigate();
  const total = day.activities.length;

  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pb-16 pt-6">
      <div className="flex items-center gap-3">
        <Link to="/" aria-label="Retour" className="rounded-full border-2 border-border p-2"><ArrowLeft className="size-4" /></Link>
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
            <MoodPicker value={mood} onChange={setMood} />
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
            <button onClick={() => { complete(day.day, mood ?? 2); nav({ to: "/" }); }} className="w-full rounded-2xl bg-primary py-4 text-lg font-bold text-primary-foreground">Valider ma journée</button>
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
