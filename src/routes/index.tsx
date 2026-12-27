import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { listBonusMissions } from "@/lib/bonus.functions";
import { toTheme } from "@/lib/themes";
import { GRADES, publishedThemesQuery, BUILTIN } from "@/lib/themes";
import { useStudent } from "@/lib/progress";
import { checkStudentName, unlockStudent } from "@/lib/student.functions";
import { nameKey, PIN_RE } from "@/lib/student-pin";
import { Logo } from "@/components/Logo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TipTop English — L'anglais du collège, pas à pas" },
      { name: "description", content: "Missions de révision de 5 minutes pour réussir l'anglais au collège : expliqué en français, pratiqué en anglais." },
      { property: "og:title", content: "TipTop English — L'anglais du collège, pas à pas" },
      { property: "og:description", content: "Expliqué en français, pratiqué en anglais. Des missions courtes adaptées aux leçons." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Home,
});

function Home() {
  const { student, save } = useStudent();
  const qc=useQueryClient();
  const [editing, setEditing] = useState(true);
  const [pending, setPending] = useState<{ name: string; grade: string; term: number } | null>(null);
  if (student === undefined) return <main className="min-h-screen" />;
  if (pending) return <CodeStep info={pending} hasDevice={student?.deviceId} onBack={() => setPending(null)} onDone={(deviceId,token) => { qc.removeQueries({queryKey:["theme"]}); qc.removeQueries({queryKey:["bonuses"]}); save({ ...pending, deviceId, token, verified: true }); setPending(null); setEditing(false); }} />;
  if (!student || editing || !student.verified) return <Welcome initial={student} onSave={async (s) => {
    // Same verified student on this device: no need to type the code again.
    if (student?.verified && student.token && nameKey(student.name) === nameKey(s.name)) {
      try {await listBonusMissions({data:{token:student.token}});save({ ...s, deviceId:student.deviceId,token:student.token,verified:true});setEditing(false);return;} catch { /* Ask for a fresh code after expiry or reset. */ }
    }
    setPending(s);
  }} />;
  return <ThemeList token={student.token} name={student.name} grade={student.grade} term={student.term} onEdit={() => setEditing(true)} />;
}

function Welcome({ initial, onSave }: { initial: { name: string; grade: string; term: number } | null; onSave: (s: { name: string; grade: string; term: number }) => void }) {
  const [name, setName] = useState("");
  const [grade, setGrade] = useState(initial?.grade ?? "5ème");
  const [term, setTerm] = useState(initial?.term ?? 1);
  const clean = name.trim().slice(0, 40);
  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pb-16 pt-10">
      <Logo size="text-3xl" />
      <h1 className="mt-8 font-display text-4xl leading-tight">Bienvenue ! 👋</h1>
      <p className="mt-2 text-lg">Comment tu t'appelles ? Ton prénom permet à ta coach de voir ce que tu as fait.</p>
      <form className="mt-6 space-y-5" onSubmit={(e) => { e.preventDefault(); if (clean) onSave({ name: clean, grade, term }); }}>
        <label className="block">
          <span className="text-sm font-bold">Ton prénom *</span>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" maxLength={40} required placeholder="Ex. Margot" className="mt-1 w-full rounded-2xl border-2 border-border bg-card px-4 py-3 text-lg outline-none focus:border-primary" />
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

function CodeStep({ info, hasDevice, onBack, onDone }: { info: { name: string }; hasDevice?: string | undefined; onBack: () => void; onDone: (deviceId: string,token:string) => void }) {
  const [hasCode, setHasCode] = useState<boolean | null>(null);
  const [pin, setPin] = useState("");
  const [pin2, setPin2] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { checkStudentName({ data: { name: info.name } }).then((r) => setHasCode(r.hasCode)).catch(() => setError("Connexion impossible, réessaie.")); }, [info.name]);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setError("");
    if (!PIN_RE.test(pin)) return setError("Ton code doit avoir 4 chiffres.");
    if (!hasCode && pin !== pin2) return setError("Les deux codes ne sont pas pareils.");
    setBusy(true);
    try {
      const r = await unlockStudent({ data: { name: info.name, pin, deviceId: hasDevice ?? crypto.randomUUID() } });
      if (r.ok) onDone(r.deviceId,r.token); else { setError(r.error); setPin(""); }
    } catch { setError("Connexion impossible, réessaie."); }
    setBusy(false);
  };
  const box = "mt-1 w-full rounded-2xl border-2 border-border bg-card px-4 py-3 text-center text-3xl tracking-[0.6em] outline-none focus:border-primary";
  const digits = (v: string) => v.replace(/\D/g, "").slice(0, 4);
  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pb-16 pt-10">
      <Logo size="text-3xl" />
      {hasCode === null && !error ? <p className="mt-10 text-muted-foreground">Un instant…</p> : (
        <form onSubmit={submit} className="mt-8 space-y-5">
          <h1 className="font-display text-4xl leading-tight">{hasCode ? `Re-bonjour ${info.name} ! 👋` : `Bienvenue ${info.name} ! ✨`}</h1>
          <p className="text-lg">{hasCode ? "Entre ton code secret à 4 chiffres pour retrouver ton parcours." : "Choisis un code secret à 4 chiffres pour protéger tes missions. Garde-le pour toi !"}</p>
          <label className="block"><span className="text-sm font-bold">{hasCode ? "Ton code secret" : "Ton nouveau code"}</span>
            <input value={pin} onChange={(e) => setPin(digits(e.target.value))} inputMode="numeric" autoComplete="off" type="password" maxLength={4} autoFocus className={box} /></label>
          {!hasCode && <label className="block"><span className="text-sm font-bold">Retape ton code</span>
            <input value={pin2} onChange={(e) => setPin2(digits(e.target.value))} inputMode="numeric" autoComplete="off" type="password" maxLength={4} className={box} /></label>}
          {error && <p role="alert" className="rounded-2xl bg-muted p-3 text-sm">{error}</p>}
          <button disabled={busy || pin.length !== 4} className="w-full rounded-2xl bg-primary py-4 text-lg font-bold text-primary-foreground disabled:opacity-40">{hasCode ? "Entrer" : "Valider mon code"}</button>
          {hasCode && <p className="text-center text-xs text-muted-foreground">Code oublié ? Demande à ta coach de le réinitialiser.</p>}
          <button type="button" onClick={onBack} className="w-full text-sm text-muted-foreground underline">Retour</button>
        </form>
      )}
    </main>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" onClick={onClick} className={`flex-1 rounded-xl border-2 py-2 font-bold ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"}`}>{children}</button>;
}

function ThemeList({ token, name, grade, term, onEdit }: { token: string | undefined; name: string; grade: string; term: number; onEdit: () => void }) {
  const { data, isLoading } = useQuery(publishedThemesQuery);
  const bonuses=useQuery({queryKey:["bonuses",token],enabled:!!token,queryFn:async()=> (await listBonusMissions({data:{token:token!}})).map(toTheme),retry:false});
  const themes = (data ?? [BUILTIN]).filter((t) => t.grade === grade && t.term === term);
  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pb-16 pt-8">
      <header className="flex items-center justify-between">
        <Logo size="text-2xl" />
        <button onClick={onEdit} className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground">{grade} · Trimestre {term}</button>
      </header>
      <h1 className="mt-8 font-display text-4xl">Hello {name} !</h1>
      <p className="mt-1 text-muted-foreground">Choisis une mission pour réviser ce que tu as vu en classe.</p>
      {!!bonuses.data?.length && <section className="mt-6 rounded-2xl border-2 border-primary bg-secondary p-4"><h2 className="font-display text-2xl">⭐ Tes missions bonus</h2>{bonuses.data.map(t=><Link key={t.id} to="/mission/$id" params={{id:t.id}} className="mt-3 block rounded-xl bg-card p-3 font-bold">{t.titleFr}<span className="block text-xs font-normal">{t.days.length} jours · Pour toi</span></Link>)}</section>}
      {bonuses.isError && <p role="alert" className="mt-4 text-sm">Pour retrouver tes bonus, entre à nouveau ton code secret.</p>}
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
