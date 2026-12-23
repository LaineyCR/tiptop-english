import { getStudentProgress, saveBonusCompletion } from "./bonus.functions";
import { getSpeech } from "./speech.functions";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export type Progress = { done: number[]; confidence: Record<number, number> };
const empty: Progress = { done: [], confidence: {} };
// Progress belongs to the student currently signed in on this device: a new first name starts fresh (only Day 1 open).
const currentName = () => {
  try { return (JSON.parse(localStorage.getItem("tiptop-go-student") || "null")?.name ?? "").trim().toLowerCase(); } catch { return ""; }
};
const keyFor = (themeId: string) => `tiptop-go-progress-${themeId}::${currentName()}`;

function read(themeId: string): Progress {
  try { return { ...empty, ...JSON.parse(localStorage.getItem(keyFor(themeId)) || "{}") }; } catch { return empty; }
}

export function useProgress(themeId: string) {
  const [p, setP] = useState<Progress>(empty);
  useEffect(() => {
    setP(read(themeId)); let active=true;
    const stored=JSON.parse(localStorage.getItem("tiptop-go-student")||"null") as Student|null;
    if(stored?.token) void getStudentProgress({data:{id:themeId,token:stored.token}}).then(rows=>{
      if(!active) return; const local=read(themeId);
      for(const row of rows) if(!local.done.includes(row.day)){local.done.push(row.day); if(row.mood_after!==null)local.confidence[row.day]=row.mood_after;}
      localStorage.setItem(keyFor(themeId),JSON.stringify(local));setP(local);
    }).catch(()=>{});
    return ()=>{active=false;};
  }, [themeId]);
  const save = (next: Progress) => { localStorage.setItem(keyFor(themeId), JSON.stringify(next)); setP(next); };
  return {
    progress: p,
    complete: (day: number, confidence: number) => {
      const cur = read(themeId);
      save({ done: Array.from(new Set([...cur.done, day])), confidence: { ...cur.confidence, [day]: confidence } });
    },
    reset: () => save(empty),
  };
}

// ---- Student identity: first name only, kept on this device ----
const NAME_KEY = "tiptop-go-student";
export type Student = { name: string; deviceId: string; grade: string; term: number; token?: string; verified?: boolean };

export function useStudent() {
  const [s, setS] = useState<Student | null | undefined>(undefined);
  useEffect(() => {
    try { setS(JSON.parse(localStorage.getItem(NAME_KEY) || "null")); } catch { setS(null); }
  }, []);
  // deviceId here is the student's history id; after a code check it comes from the server.
  const save = (next: Omit<Student, "deviceId"> & { deviceId?: string }) => {
    const prev = s ?? null;
    const full: Student = { ...next, deviceId: next.deviceId ?? prev?.deviceId ?? crypto.randomUUID() };
    localStorage.setItem(NAME_KEY, JSON.stringify(full));
    setS(full);
  };
  return { student: s, save };
}

export async function recordCompletion(c: { student: Student; themeId: string; themeTitle: string; day: number; moodBefore: number | null; moodAfter: number | null; score?: { ok: number; total: number } | null; mistakes?: { q: string; expected: string; given: string }[]; feedback?: string | null; bonus?: boolean }) {
  if(c.bonus) {
    if(!c.student.token) throw new Error("Entre à nouveau ton code secret.");
    await saveBonusCompletion({data:{token:c.student.token,id:c.themeId,day:c.day,moodBefore:c.moodBefore!,moodAfter:c.moodAfter!,score:c.score??null,mistakes:c.mistakes??[],feedback:c.feedback??null}});return;
  }
  const { error } = await supabase.from("completions").insert({
    student_name: c.student.name.slice(0, 40), device_id: c.student.deviceId, theme_id: c.themeId,
    theme_title: c.themeTitle.slice(0, 200), day: c.day, mood_before: c.moodBefore, mood_after: c.moodAfter, score: c.score?.ok ?? null, score_max: c.score?.total ?? null, mistakes: (c.mistakes ?? []).slice(0, 50), feedback: c.feedback?.slice(0, 500) ?? null,
  });
  if (error) console.error("completion not saved", error);
}

let currentAudio: HTMLAudioElement | null = null;
const SILENT = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
const urlCache = new Map<string, Promise<string>>();

export function stopSpeaking() {
  if (currentAudio) { currentAudio.pause(); currentAudio = null; }
  if (typeof window !== "undefined") window.speechSynthesis?.cancel();
}

function speechUrl(clean: string) {
  let p = urlCache.get(clean);
  if (!p) {
    p = getSpeech({ data: { text: clean } }).then((r) => r.url);
    urlCache.set(clean, p);
    p.catch(() => urlCache.delete(clean));
  }
  return p;
}

function normalize(text: string) {
  return text.replace(/([.!?])\s*[—·→]\s*/g, "$1 ")
    .replace(/\s*[—·→]\s*/g, ". ").replace(/\s+/g, " ").trim()
    .match(/[^.!?]+[.!?]*/g)?.map((part) => part.trim()).filter(Boolean)
    .map((part) => /[.!?]$/.test(part) ? part : `${part}.`) ?? [];
}

// Get recordings ready in the background so taps play almost instantly.
export function prefetchSpeech(texts: string[]) {
  if (typeof window === "undefined") return;
  const uniq = [...new Set(texts.map((t) => normalize(t).join(" ")).filter((t) => t && t.length <= 300))];
  let i = 0;
  const worker = async () => { while (i < uniq.length) { const t = uniq[i++]!; await speechUrl(t).catch(() => {}); } };
  void Promise.all([worker(), worker(), worker()]);
}

export function speak(text: string, rate = 0.9) {
  if (typeof window === "undefined") return;
  stopSpeaking();
  // One continuous recording preserves the voice and avoids output restarting
  // (and clipping its onset) at every sentence boundary.
  const parts = normalize(text);
  if (!parts.length) return;
  const p = speechUrl(parts.join(" "));
  const audio = new Audio();
  currentAudio = audio;
  // Start the element inside the tap itself: phones (especially after the
  // microphone was used) refuse a play() that only happens once the audio URL
  // has arrived. A silent clip unlocks it, then the real sentence replaces it.
  try { audio.src = SILENT; void audio.play()?.catch?.(() => {}); } catch { /* ignore */ }
  p.then((url) => {
    if (currentAudio !== audio) return;
    audio.src = url;
    audio.playbackRate = rate < 0.85 ? 0.75 : 1;
    audio.onended = () => { if (currentAudio === audio) currentAudio = null; };
    return audio.play();
  }).catch(() => {
    if (currentAudio !== audio) return;
    currentAudio = null;
    toast.error("L’audio n’a pas pu être lu. Réessaie avec le bouton écouter.");
  });
}
