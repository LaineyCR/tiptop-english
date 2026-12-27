import { vocabImage } from "@/lib/vocab-images";
import { bonusImage } from "@/lib/bonus-images";
import { schoolProfileImage } from "@/lib/school-profile-images";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { uploadRecording } from "@/lib/recording.functions";
import { Volume2, Snail, Languages, Mic, Square, Play, Check, X, RotateCcw } from "lucide-react";
import type { Activity, Phrase } from "@/lib/mission";
import { speak, stopSpeaking } from "@/lib/progress";
import { Button } from "@/components/ui/button";
import { Clock } from "@/components/Clock";
import { shuffleNotSorted } from "@/lib/shuffle";

function Listen({ text, slow = true }: { text: string; slow?: boolean }) {
  return (
    <span className="flex gap-1">
      <button onClick={() => speak(text)} aria-label="Écouter" className="rounded-full bg-primary p-2 text-primary-foreground"><Volume2 className="size-4" /></button>
      {slow && <button onClick={() => speak(text, 0.7)} aria-label="Écouter lentement" className="rounded-full bg-secondary p-2 text-secondary-foreground"><Snail className="size-4" /></button>}
    </span>
  );
}

function PhraseRow({ p }: { p: Phrase }) {
  const [fr, setFr] = useState(false);
  return (
    <li className="rounded-2xl border-2 border-border bg-card p-3">
      <div className="flex items-center gap-3">
        <Listen text={p.en} />
        <p className="flex-1 font-semibold">{p.en}</p>
        <button onClick={() => setFr(!fr)} aria-label="Coup de pouce en français" className="rounded-full border-2 border-border p-2 text-muted-foreground"><Languages className="size-4" /></button>
      </div>
      {fr && (
        <div className="mt-2 rounded-xl bg-muted px-3 py-2 text-sm">
          🇫🇷 {p.fr}{p.tip && <span className="mt-1 block text-muted-foreground">🗣️ {p.tip}</span>}
        </div>
      )}
    </li>
  );
}

function Vocab({ a, onDone }: { a: Extract<Activity, { kind: "vocab" }>; onDone: (r?: Score) => void }) {
  const [phase, setPhase] = useState<"discover" | "play">("discover");
  const [round, setRound] = useState(0);
  // Each word is asked at most once per game: draw targets from a shuffled order.
  const [order] = useState(() => {
    const idx = a.chunks.map((_, k) => k);
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [idx[i], idx[j]] = [idx[j]!, idx[i]!]; }
    return idx;
  });
  const [target, setTarget] = useState(() => order[0]!);
  const [pick, setPick] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [errs, setErrs] = useState<Mistake[]>([]);
  const rounds = Math.min(4, a.chunks.length);

  const hear = (k: number) => speak(a.chunks[k]!.en);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const later = (k: number) => { if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => hear(k), 400); };
  const startPlay = () => { setPhase("play"); later(target); };
  const choose = (k: number) => {
    if (pick !== null) return;
    setPick(k);
    if (k === target) { setScore(score + 1); speak(a.chunks[k]!.en); } else setErrs([...errs, { q: `${a.title} — mot entendu`, expected: a.chunks[target]!.en, given: a.chunks[k]!.en }]);
  };
  const next = () => {
    if (round === rounds - 1) return onDone({ ok: score, total: rounds, mistakes: errs });
    const nextTarget = order[round + 1]!;
    setTarget(nextTarget);
    setRound(round + 1);
    setPick(null);
    later(nextTarget);
  };

  if (phase === "discover")
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {a.chunks.map((c, k) => (
            <button key={c.en} onClick={() => hear(k)} className="flex flex-col items-center gap-1 rounded-2xl border-2 border-border bg-card p-4 transition hover:-translate-y-0.5">
              <Pic c={c} size="h-24" />
              <span className="font-semibold">{c.en}</span>
              <Volume2 className="size-4 text-muted-foreground" />
            </button>
          ))}
        </div>
        <button onClick={a.practiceOnly ? () => onDone() : startPlay} className="w-full rounded-2xl bg-primary py-3 font-bold text-primary-foreground">{a.practiceOnly ? "À moi de parler →" : "On joue ! 🎧"}</button>
      </div>
    );

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Manche {round + 1} / {rounds} · ⭐ {score}</p>
      <button onClick={() => hear(target)} className="flex w-full items-center justify-center gap-3 rounded-2xl bg-primary py-4 font-bold text-primary-foreground">
        <Volume2 className="size-5" /> Réécouter
      </button>
      <div className="grid grid-cols-2 gap-3">
        {a.chunks.map((c, k) => {
          const state = pick === null ? "" : k === target ? "border-success bg-success/15" : k === pick ? "border-destructive bg-destructive/10" : "opacity-50";
          return (
            <button key={c.en} disabled={pick !== null} onClick={() => choose(k)}
              className={`grid place-items-center overflow-hidden rounded-2xl border-2 border-border bg-card p-2 text-5xl transition ${state}`}>
              <Pic c={c} size="h-28" />
            </button>
          );
        })}
      </div>
      {pick !== null && (
        <div className="space-y-3">
          <p className="rounded-xl bg-muted p-3 text-sm">
            {pick === target ? `✨ Bravo ! « ${a.chunks[target]!.en} »` : `Pas grave ! C'était « ${a.chunks[target]!.en} » ${a.chunks[target]!.emoji}`}
          </p>
          <button onClick={next} className="w-full rounded-2xl bg-primary py-3 font-bold text-primary-foreground">
            {round === rounds - 1 ? "Continuer →" : "Suivante →"}
          </button>
        </div>
      )}
    </div>
  );
}

function Choice({ a, onDone }: { a: Extract<Activity, { kind: "choice" }>; onDone: (r?: Score) => void }) {
  const [i, setI] = useState(0);
  const [ok, setOk] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [errs, setErrs] = useState<Mistake[]>([]);
  const q = a.questions[i]!;
  const last = i === a.questions.length - 1;
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Question {i + 1} / {a.questions.length}</p>
      {q.time && <Clock time={q.time} className="mx-auto h-36" />}
      <p className="font-display text-2xl">{q.prompt}</p>
      <div className="grid gap-3">
        {q.options.map((o, k) => {
          const state = pick === null ? "" : k === q.answer ? "border-success bg-success/15" : k === pick ? "border-destructive bg-destructive/10" : "opacity-50";
          return (
            <button key={o} disabled={pick !== null} onClick={() => { setPick(k); if (k === q.answer) setOk(ok + 1); else setErrs([...errs, { q: q.prompt, expected: q.options[q.answer] ?? "", given: o }]); speak(q.options[q.answer] ?? ""); }}
              className={`flex items-center justify-between rounded-2xl border-2 border-border bg-card p-4 text-left text-lg font-semibold transition ${state}`}>
              {o}
              {pick !== null && k === q.answer && <Check className="text-success" />}
              {pick === k && k !== q.answer && <X className="text-destructive" />}
            </button>
          );
        })}
      </div>
      {pick !== null && (
        <div className="space-y-3">
          <p className="rounded-xl bg-muted p-3 text-sm">{pick === q.answer ? "✨ Bravo ! " : "Pas grave, c'est comme ça qu'on apprend. "}{q.why}</p>
          <button onClick={() => (last ? onDone({ ok, total: a.questions.length, mistakes: errs }) : (setI(i + 1), setPick(null)))} className="w-full rounded-2xl bg-primary py-3 font-bold text-primary-foreground">
            {last ? "Terminer" : "Suivante →"}
          </button>
        </div>
      )}
    </div>
  );
}

function Build({ a, onDone }: { a: Extract<Activity, { kind: "build" }>; onDone: (r?: Score) => void }) {
  const [i, setI] = useState(0);
  const [good, setGood] = useState(0);
  const [tried, setTried] = useState(false);
  const [chosen, setChosen] = useState<number[]>([]);
  const [errs, setErrs] = useState<Mistake[]>([]);
  const it = a.items[i]!;
  const [orders] = useState(() => a.items.map((x) => shuffleNotSorted(x.words.length)));
  const sentence = chosen.map((k) => it.words[k]).join(" ");
  const full = chosen.length === it.words.length;
  const ok = sentence === it.answer;
  const firstOk = !tried && ok ? 1 : 0;
  const withThis = () => (!tried && full && !ok ? [...errs, { q: it.fr, expected: it.answer, given: sentence }] : errs);
  const next = () => { const all = withThis(); if (i === a.items.length - 1) onDone({ ok: good + firstOk, total: a.items.length, mistakes: all }); else { setErrs(all); setGood(good + firstOk); setTried(false); setI(i + 1); setChosen([]); } };
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">🇫🇷 {it.fr}</p>
      <div className="min-h-16 rounded-2xl border-2 border-dashed border-border bg-card p-3 text-lg font-semibold">{sentence || "…"}</div>
      <div className="flex flex-wrap gap-2">
        {(orders[i] ?? []).map((k) => { const w = it.words[k]; return (
          <button key={k} disabled={chosen.includes(k)} onClick={() => setChosen([...chosen, k])}
            className="rounded-xl border-2 border-border bg-secondary px-3 py-2 font-semibold text-secondary-foreground disabled:opacity-30">{w}</button>
        ); })}
      </div>
      {full && (
        <div className="space-y-3">
          <p className="rounded-xl bg-muted p-3 text-sm">{ok ? "✨ Parfait !" : `Presque ! La bonne phrase : ${it.answer}`}</p>
          <div className="flex gap-2">
            <Listen text={it.answer} />
            {!ok && <button onClick={() => { setErrs(withThis()); setTried(true); setChosen([]); }} className="flex flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-border py-3 font-bold"><RotateCcw className="size-4" />Réessayer</button>}
            <button onClick={next} className="flex-1 rounded-2xl bg-primary py-3 font-bold text-primary-foreground">Suivante →</button>
          </div>
        </div>
      )}
      {chosen.length > 0 && !full && <button onClick={() => setChosen([])} className="text-sm text-muted-foreground underline">Effacer</button>}
    </div>
  );
}

function MicCheck() {
  const [state, setState] = useState<"idle" | "ok" | "denied" | "error">("idle");
  const enable = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      s.getTracks().forEach((t) => t.stop());
      setState("ok");
    } catch (e) {
      setState(e instanceof DOMException && e.name === "NotAllowedError" ? "denied" : "error");
    }
  };
  if (state === "ok") return <p className="rounded-xl bg-success/15 px-3 py-2 text-sm font-semibold">🎙️ Micro prêt, tu peux t'enregistrer !</p>;
  return (
    <div className="space-y-2 rounded-2xl border-2 border-dashed border-border p-3 text-sm">
      <button onClick={enable} className="flex items-center gap-2 rounded-full bg-primary px-4 py-2 font-bold text-primary-foreground"><Mic className="size-4" />Activer le micro</button>
      {state === "denied" && <p className="text-muted-foreground">Le micro est bloqué par le navigateur. Clique sur le cadenas 🔒 dans la barre d'adresse, autorise le micro, puis réessaie.</p>}
      {state === "error" && <p className="text-muted-foreground">Aucun micro détecté sur cet appareil. Tu peux quand même dire les phrases à voix haute !</p>}
    </div>
  );
}

function Recorder({ fr, model }: { fr: string; model: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [rec, setRec] = useState(false);
  const [showModel, setShowModel] = useState(false);
  const mr = useRef<MediaRecorder | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [err, setErr] = useState(false);
  const [micErr, setMicErr] = useState<"" | "denied" | "error">("");
  const ctx = useContext(RecordingCtx);
  const last = useRef<Blob | null>(null);
  // Only the student's final attempt is sent, when she leaves the exercise.
  useEffect(() => () => { if (ctx && last.current) void saveRecording(ctx, fr, model, last.current); }, []);
  const replay = async () => {
    const a = audioRef.current;
    if (!a || !url) return;
    try {
      stopSpeaking();
      if (a.src !== url) { a.src = url; a.load(); }
      a.currentTime = 0; a.volume = 1;
      await a.play();
      setErr(false);
    } catch { setErr(true); }
  };
  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks: Blob[] = [];
      const types = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg"];
      const mimeType = types.find((t) => typeof MediaRecorder.isTypeSupported === "function" && MediaRecorder.isTypeSupported(t));
      const m = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      m.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };
      m.onstop = () => {
        const type = m.mimeType || mimeType || "audio/mp4";
        setUrl((old) => { if (old) URL.revokeObjectURL(old); return URL.createObjectURL(new Blob(chunks, { type })); });
        setErr(false);
        last.current = new Blob(chunks, { type });
        stream.getTracks().forEach((t) => t.stop());
      };
      m.start(); mr.current = m; setRec(true); setMicErr("");
    } catch (e) { setMicErr(e instanceof DOMException && e.name === "NotAllowedError" ? "denied" : "error"); }
  };
  return (
    <div className="space-y-3 rounded-2xl border-2 border-border bg-card p-4">
      <p className="font-semibold">🇫🇷 {fr}</p>
      <div className="flex flex-wrap gap-2">
        {!rec ? (
          <button onClick={start} className="flex items-center gap-2 rounded-full bg-accent px-4 py-2 font-bold text-accent-foreground"><Mic className="size-4" />{url ? "Recommencer" : "Enregistrer"}</button>
        ) : (
          <button onClick={() => { mr.current?.stop(); setRec(false); }} className="flex animate-pulse items-center gap-2 rounded-full bg-destructive px-4 py-2 font-bold text-destructive-foreground"><Square className="size-4" />Stop</button>
        )}
        {url && <button onClick={replay} className="flex items-center gap-2 rounded-full border-2 border-border px-4 py-2 font-bold"><Play className="size-4" />Me réécouter</button>}
        <button onClick={() => setShowModel(!showModel)} className="rounded-full border-2 border-border px-4 py-2 text-sm font-semibold text-muted-foreground">Coup de pouce</button>
      </div>
      <audio ref={audioRef} playsInline preload="auto" className="hidden" />
      {err && <p className="text-sm font-semibold text-destructive">Impossible de rejouer, réessaie d'enregistrer.</p>}
      {micErr === "denied" && <p className="text-sm font-semibold text-destructive">Le micro est bloqué : clique sur le cadenas 🔒 dans la barre d'adresse pour l'autoriser, puis réessaie.</p>}
      {micErr === "error" && <p className="text-sm font-semibold text-destructive">Le micro n'est pas disponible. Tu peux quand même dire la phrase à voix haute !</p>}
      {showModel && <div className="flex items-center gap-2 rounded-xl bg-muted p-3"><Listen text={model} /><span>{model}</span></div>}
    </div>
  );
}

export type Mistake = { q: string; expected: string; given: string };
export type Score = { ok: number; total: number; mistakes?: Mistake[] };
export type RecordingInfo = { token?: string | undefined; studentName: string; deviceId: string; themeId: string; themeTitle: string; day: number; dayTitle: string };
export const RecordingCtx = createContext<RecordingInfo | null>(null);

async function saveRecording(c: RecordingInfo, fr: string, model: string, blob: Blob) {
  const ext = blob.type.includes("mp4") ? "m4a" : blob.type.includes("ogg") ? "ogg" : "webm";
  const buf = new Uint8Array(await blob.arrayBuffer());
  let bin = ""; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  try {
    const r = await uploadRecording({ data: { ...(c.token?{token:c.token}:{}), studentName: c.studentName.slice(0, 40), deviceId: c.deviceId, themeId: c.themeId, themeTitle: c.themeTitle.slice(0, 200), day: c.day, dayTitle: c.dayTitle.slice(0, 200), promptFr: fr, model, ext, audio: btoa(bin) } });
    if (!r.ok) console.error("recording not saved");
  } catch (e) { console.error("recording not saved", e); }
}

export const PictureMissionCtx = createContext<string | null>(null);

function Pic({ c, size }: { c: { en: string; emoji: string; time?: string }; size: string }) {
  const missionId = useContext(PictureMissionCtx);
  if (c.time) return <Clock time={c.time} className={size} />;
  const bonusSrc = schoolProfileImage(missionId, c.en) ?? bonusImage(missionId, c.en);
  const src = bonusSrc ?? vocabImage(c.en);
  return src ? <img src={src} alt="" loading="lazy" width={816} height={816} className={bonusSrc ? "h-40 w-full rounded-xl object-contain" : `${size} w-auto rounded-xl object-cover`} /> : <span className="text-5xl">{c.emoji}</span>;
}

export function ActivityView({ a, onDone }: { a: Activity; onDone: (r?: Score) => void }) {
  const Next = ({ label = "Continuer →" }: { label?: string }) => (
    <button onClick={() => onDone()} className="w-full rounded-2xl bg-primary py-3 font-bold text-primary-foreground">{label}</button>
  );
  if (a.kind === "bridge")
    return (
      <div className="space-y-4">
        <span className="inline-block rounded-full bg-secondary px-3 py-1 text-xs font-bold uppercase tracking-wide text-secondary-foreground">🇫🇷 On t'explique en français</span>
        <h2 className="font-display text-3xl">{a.title}</h2>
        {a.fr.map((t) => <p key={t} className="text-lg leading-relaxed">{t}</p>)}
        {a.rule && (
          <div className="space-y-2 rounded-2xl bg-card p-4 shadow-[var(--shadow-pop)]">
            {a.rule.map((r) => (
              <div key={r.label} className="flex items-center gap-3">
                <span className="rounded-lg bg-primary px-2 py-1 text-sm font-bold text-primary-foreground">{r.label}</span>
                <span className="flex-1 font-semibold">{r.text}</span>
                <Listen text={r.text.split("→").pop() ?? r.text} slow={false} />
              </div>
            ))}
          </div>
        )}
        <Next label="J'ai compris, on essaie →" />
      </div>
    );
  return (
    <div className="space-y-4">
      <h2 className="font-display text-3xl">{a.title}</h2>
      {a.kind === "choice" && a.instructionEn && (
        <div className="flex items-start gap-3">
          <Button variant="default" size="icon" aria-label="Écouter la consigne complète" title="Écouter la consigne complète" onClick={() => speak(`${a.title}. ${a.instructionEn}`)}>
            <Volume2 className="size-4" />
          </Button>
          <p className="flex-1 font-semibold">{a.instructionEn}</p>
        </div>
      )}
      <p className="text-muted-foreground">{a.frIntro}</p>
      {a.kind === "vocab" && <Vocab a={a} onDone={onDone} />}
      {a.kind === "listen" && (<><ul className="space-y-2">{a.phrases.map((p) => <PhraseRow key={p.en} p={p} />)}</ul><Next /></>)}
      {a.kind === "choice" && <Choice a={a} onDone={onDone} />}
      {a.kind === "build" && <Build a={a} onDone={onDone} />}
      {a.kind === "speak" && (<><MicCheck />{a.prompts.map((p) => <Recorder key={p.model} {...p} />)}<p className="text-xs text-muted-foreground">🎙️ Tes enregistrements sont envoyés à ta coach pour qu'elle puisse t'écouter et t'aider.</p><Next /></>)}
    </div>
  );
}
