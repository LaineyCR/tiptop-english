import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { GRADES, publishedThemesQuery, BUILTIN } from "@/lib/themes";
import { useStudent } from "@/lib/progress";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TipTop Go — L'anglais du collège, pas à pas" },
      { name: "description", content: "Missions de révision de 5 minutes pour réussir l'anglais au collège : expliqué en français, pratiqué en anglais." },
      { property: "og:title", content: "TipTop Go — L'anglais du collège, pas à pas" },
      { property: "og:description", content: "Expliqué en français, pratiqué en anglais. 5 jours, 5 minutes par jour." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Home,
});

function Home() {
  const { student, save } = useStudent();
  const [editing, setEditing] = useState(false);
  if (student === undefined) return <main className="min-h-screen" />;
  if (!student || editing) return <Welcome initial={student} onSave={(s) => { save(s); setEditing(false); }} />;
  return <ThemeList name={student.name} grade={student.grade} term={student.term} onEdit={() => setEditing(true)} />;
}

function Welcome({ initial, onSave }: { initial: { name: string; grade: string; term: number } | null; onSave: (s: { name: string; grade: string; term: number }) => void }) {
  const [name, setName] = useState(initial?.name ?? "");
  const [grade, setGrade] = useState(initial?.grade ?? "5ème");
  const [term, setTerm] = useState(initial?.term ?? 1);
  const clean = name.trim().slice(0, 40);
  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pb-16 pt-10">
      <p className="font-display text-3xl">TipTop<span className="text-accent">Go!</span></p>
      <h1 className="mt-8 font-display text-4xl leading-tight">Bienvenue ! 👋</h1>
      <p className="mt-2 text-lg">Comment tu t'appelles ? Ton prénom permet à ta coach de voir ce que tu as fait.</p>
      <form className="mt-6 space-y-5" onSubmit={(e) => { e.preventDefault(); if (clean) onSave({ name: clean, grade, term }); }}>
        <label className="block">
          <span className="text-sm font-bold">Ton prénom *</span>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} required placeholder="Ex. Margot" className="mt-1 w-full rounded-2xl border-2 border-border bg-card px-4 py-3 text-lg outline-none focus:border-primary" />
          <span className="mt-1 block text-xs text-muted-foreground">Si une autre élève a le même prénom, ajoute ton initiale (ex. Léa M.).</span>
        </label>
        <div>
          <span className="text-sm font-bold">Ta classe</span>
          <div className="mt-1 flex gap-2">{GRADES.map((g) => <Chip key={g} on={grade === g} onClick={() => setGrade(g)}>{g}</Chip>)}</div>
        </div>
        <div>
          <span className="text-sm font-bold">Le trimestre</span>
          <div className="mt-1 flex gap-2">{[1, 2, 3].map((t) => <Chip key={t} on={term === t} onClick={() => setTerm(t)}>T{t}</Chip>)}</div>
        </div>
        <button disabled={!clean} className="w-full rounded-2xl bg-primary py-4 text-lg font-bold text-primary-foreground disabled:opacity-40">C'est parti !</button>
      </form>
      <Link to="/connexion" className="mt-12 block text-center text-xs text-muted-foreground underline">Espace coach</Link>
    </main>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" onClick={onClick} className={`flex-1 rounded-xl border-2 py-2 font-bold ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"}`}>{children}</button>;
}

function ThemeList({ name, grade, term, onEdit }: { name: string; grade: string; term: number; onEdit: () => void }) {
  const { data, isLoading } = useQuery(publishedThemesQuery);
  const themes = (data ?? [BUILTIN]).filter((t) => t.grade === grade && t.term === term);
  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pb-16 pt-8">
      <header className="flex items-center justify-between">
        <p className="font-display text-2xl">TipTop<span className="text-accent">Go!</span></p>
        <button onClick={onEdit} className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground">{grade} · Trimestre {term}</button>
      </header>
      <h1 className="mt-8 font-display text-4xl">Hello {name} !</h1>
      <p className="mt-1 text-muted-foreground">Choisis une mission pour réviser ce que tu as vu en classe.</p>
      <ol className="mt-6 space-y-3">
        {themes.map((t) => (
          <li key={t.id}>
            <Link to="/mission/$id" params={{ id: t.id }} className="flex items-center gap-4 rounded-2xl border-2 border-border bg-card p-4 transition hover:-translate-y-0.5 hover:border-primary">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-muted text-2xl">{t.days[0]?.emoji ?? "📘"}</span>
              <div className="flex-1">
                <p className="font-bold">{t.titleFr}</p>
                <p className="text-sm text-muted-foreground">{t.days.length} jours</p>
              </div>
              <ChevronRight className="text-muted-foreground" />
            </Link>
          </li>
        ))}
      </ol>
      {!isLoading && themes.length === 0 && (
        <div className="mt-6 rounded-3xl border-2 border-dashed border-border bg-muted p-6 text-center">
          <p className="text-5xl">🚧</p>
          <p className="mt-3 font-display text-2xl">Work in progress</p>
          <p className="mt-2">Les missions de la {grade} · Trimestre {term} arrivent bientôt. Ta coach les prépare ! ✨</p>
          <button onClick={onEdit} className="mt-5 w-full rounded-2xl bg-primary py-3 font-bold text-primary-foreground">Changer de classe ou de trimestre</button>
        </div>
      )}
      <button onClick={onEdit} className="mt-10 w-full text-sm text-muted-foreground underline">Ce n'est pas moi / changer de classe</button>
    </main>
  );
}
