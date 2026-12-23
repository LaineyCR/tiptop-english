import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, ChevronLeft } from "lucide-react";
import type { Theme } from "@/lib/themes";
import { prefetchSpeech, recordCompletion, stopSpeaking, useProgress, useStudent } from "@/lib/progress";
import { ActivityView, PictureMissionCtx, RecordingCtx, type Mistake } from "@/components/Activities";
import type { Day } from "@/lib/mission";

const MOODS = ["😰", "😕", "🙂", "😄"];

export function DayPlayer({ theme, day, preview, onExit }: { theme: Theme; day: Day; preview?: boolean; onExit?: () => void }) {
  const [step, setStep] = useState(-1);
  const [moodBefore, setMoodBefore] = useState<number | null>(null);
  const [score, setScore] = useState({ ok: 0, total: 0 });
  const [mistakes, setMistakes] = useState<Mistake[]>([]);
  const [mood, setMood] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");
  const { complete } = useProgress(theme.id);
  const { student } = useStudent();
  const nav = useNavigate();
  const total = day.activities.length;
  // Resume where the student left off if she leaves the day and comes back.
  const saveKey = student ? `tiptop-go-day-${theme.id}-${day.day}::${student.name.trim().toLowerCase()}` : null;
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (preview || !saveKey) return;
    try {
      const v = JSON.parse(localStorage.getItem(saveKey) || "null");
      if (v) { setStep(v.step); setMoodBefore(v.moodBefore); setScore(v.score); setMistakes(v.mistakes ?? []); setMood(v.mood ?? null); setFeedback(v.feedback ?? ""); }
    } catch { /* ignore */ }
    setLoaded(true);
  }, [saveKey, preview]);
  useEffect(() => {
    if (preview || !saveKey || !loaded) return;
    if (step === -1) localStorage.removeItem(saveKey);
    else localStorage.setItem(saveKey, JSON.stringify({ step, moodBefore, score, mistakes, mood, feedback }));
  }, [saveKey, preview, loaded, step, moodBefore, score, mistakes, mood, feedback]);

  // Never let a sentence from a previous step play (or finish) on the next one.
  useEffect(() => { stopSpeaking(); }, [step]);
  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => {
    const t: string[] = [];
    for (const a of day.activities) {
      if (a.kind === "vocab") a.chunks.forEach((c) => t.push(c.en));
      if (a.kind === "listen") a.phrases.forEach((p) => t.push(p.en));
      if (a.kind === "bridge") a.rule?.forEach((r) => t.push(r.text.split("→").pop() ?? r.text));
      if (a.kind === "choice") { if (a.instructionEn) t.push(`${a.title}. ${a.instructionEn}`); a.questions.forEach((q) => t.push(q.options[q.answer] ?? "")); }
      if (a.kind === "build") a.items.forEach((it) => t.push(it.answer));
      if (a.kind === "speak") a.prompts.forEach((p) => t.push(p.model));
    }
    prefetchSpeech(t);
  }, [day]);

  const [saving,setSaving]=useState(false);
  const [saveError,setSaveError]=useState("");
  const finish = async () => {
    if (preview) { if (onExit) onExit(); else setStep(-1); return; }
    setSaving(true); setSaveError("");
    try {
    if (student) await recordCompletion({ student, themeId: theme.id, themeTitle: theme.titleFr, day: day.day, moodBefore, moodAfter: mood, score: score.total ? score : null, mistakes, feedback: feedback.trim() || null, bonus:!!theme.assignedTo });
    if (saveKey) localStorage.removeItem(saveKey);
    complete(day.day,mood!);
    } catch {setSaveError("Enregistrement impossible. Réessaie."); setSaving(false);return;}
    nav({ to: "/mission/$id", params: { id: theme.id } });
  };

  // Leaving mid-day: ask first; if she leaves anyway, nothing is kept.
  const midDay = !preview && step >= 0 && step < total;
  const [confirmLeave, setConfirmLeave] = useState(false);
  useEffect(() => {
    if (!midDay || !saveKey) return;
    const ask = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    const clear = () => { try { localStorage.removeItem(saveKey); } catch { /* ignore */ } };
    window.addEventListener("beforeunload", ask);
    window.addEventListener("pagehide", clear);
    return () => { window.removeEventListener("beforeunload", ask); window.removeEventListener("pagehide", clear); };
  }, [midDay, saveKey]);
  const leave = () => {
    if (saveKey) localStorage.removeItem(saveKey);
    nav({ to: "/mission/$id", params: { id: theme.id } });
  };

  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pb-16 pt-6">
      <div className="flex items-center gap-3">
        {preview ? <span className="rounded-full bg-secondary px-2 py-1 text-xs font-bold">Aperçu</span> :
          midDay ? (
            <button onClick={() => setConfirmLeave(true)} aria-label="Retour" className="rounded-full border-2 border-border p-2"><ArrowLeft className="size-4" /></button>
          ) : (
            <Link to="/mission/$id" params={{ id: theme.id }} aria-label="Retour" className="rounded-full border-2 border-border p-2"><ArrowLeft className="size-4" /></Link>
          )}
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
            {moodBefore == null && <p className="text-sm font-semibold text-primary">Choisis ton humeur pour commencer 👆</p>}
            <button disabled={moodBefore == null} onClick={() => { setScore({ ok: 0, total: 0 }); setMistakes([]); setStep(0); }} className="w-full disabled:opacity-40 rounded-2xl bg-primary py-4 text-lg font-bold text-primary-foreground">C'est parti !</button>
          </div>
        )}
        {step >= 0 && (
          <button onClick={() => setStep(step - 1)} className="mb-4 flex items-center gap-1 text-sm font-semibold text-muted-foreground"><ChevronLeft className="size-4" />{step === 0 ? "Retour au début du jour" : "Étape précédente"}</button>
        )}
        {step >= 0 && step < total && <PictureMissionCtx.Provider value={theme.id}><RecordingCtx.Provider value={!preview && student ? { studentName: student.name, deviceId: student.deviceId, themeId: theme.id, themeTitle: theme.titleFr, day: day.day, dayTitle: day.titleFr, token: student.token } : null}><ActivityView key={step} a={day.activities[step]!} onDone={(r) => { if (r) { setScore((s) => ({ ok: s.ok + r.ok, total: s.total + r.total })); if (r.mistakes?.length) setMistakes((m) => [...m, ...r.mistakes!]); } setStep(step + 1); }} /></RecordingCtx.Provider></PictureMissionCtx.Provider>}
        {step === total && (
          <div className="space-y-5 text-center">
            <p className="text-7xl">🎉</p>
            <h1 className="font-display text-4xl">Well done!</h1>
            {score.total > 0 && <p className="font-display text-3xl">⭐ {score.ok} / {score.total}</p>}
            <p className="text-lg">Tu as terminé le jour {day.day}. Et maintenant, tu te sens comment pour parler ?</p>
            <MoodPicker value={mood} onChange={setMood} />
            <div className="space-y-3 rounded-3xl border-2 border-border bg-card p-4 text-left">
              <div className="text-center">
                <h2 className="font-display text-2xl">À toi de faire un retour</h2>
                <p className="mt-1 text-sm text-muted-foreground">Ton feedback améliore le processus, c'est dans les deux sens !</p>
              </div>
              <label htmlFor="day-feedback" className="block text-sm font-semibold">
                How did you feel the mission go? Easy, Medium or a bit hard? If not, do you want to say something to the coach next time, any suggestions?
              </label>
              <textarea id="day-feedback" value={feedback} onChange={(e) => setFeedback(e.target.value.slice(0, 500))} rows={4} placeholder="Écris ici si tu veux… (facultatif)" className="w-full rounded-xl border-2 border-border bg-background p-3" />
              <p className="text-xs text-muted-foreground">Facultatif — tu peux valider ta journée sans rien écrire.</p>
            </div>
            {mood == null && <p className="text-sm font-semibold text-primary">Choisis ton humeur pour valider 👆</p>}
            {saveError && <p role="alert">{saveError}</p>}
            <button disabled={mood == null || saving} onClick={finish} className="w-full disabled:opacity-40 rounded-2xl bg-primary py-4 text-lg font-bold text-primary-foreground">{preview ? "Terminer l'aperçu" : "Valider ma journée"}</button>
          </div>
        )}
      </div>
      {confirmLeave && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-foreground/40 px-6">
          <div className="w-full max-w-sm space-y-4 rounded-3xl bg-card p-6 text-center shadow-xl">
            <p className="text-4xl">✋</p>
            <h2 className="font-display text-2xl">Quitter le jour en cours ?</h2>
            <p className="text-muted-foreground">Si tu pars maintenant, ta progression de ce jour ne sera pas enregistrée.</p>
            <button onClick={() => setConfirmLeave(false)} className="w-full rounded-2xl bg-primary py-3 font-bold text-primary-foreground">Rester et continuer</button>
            <button onClick={leave} className="w-full rounded-2xl border-2 border-border py-3 font-bold">Quitter sans enregistrer</button>
          </div>
        </div>
      )}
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
