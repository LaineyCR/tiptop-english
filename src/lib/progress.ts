import { getSpeech } from "./speech.functions";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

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
  useEffect(() => setP(read(themeId)), [themeId]);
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
export type Student = { name: string; deviceId: string; grade: string; term: number };

export function useStudent() {
  const [s, setS] = useState<Student | null | undefined>(undefined);
  useEffect(() => {
    try { setS(JSON.parse(localStorage.getItem(NAME_KEY) || "null")); } catch { setS(null); }
  }, []);
  const save = (next: Omit<Student, "deviceId">) => {
    const prev = s ?? null;
    const full: Student = { ...next, deviceId: prev?.deviceId ?? crypto.randomUUID() };
    localStorage.setItem(NAME_KEY, JSON.stringify(full));
    setS(full);
  };
  return { student: s, save };
}

export async function recordCompletion(c: { student: Student; themeId: string; themeTitle: string; day: number; moodBefore: number | null; moodAfter: number | null; score?: { ok: number; total: number } | null; mistakes?: { q: string; expected: string; given: string }[]; feedback?: string | null }) {
  const { error } = await supabase.from("completions").insert({
    student_name: c.student.name.slice(0, 40), device_id: c.student.deviceId, theme_id: c.themeId,
    theme_title: c.themeTitle.slice(0, 200), day: c.day, mood_before: c.moodBefore, mood_after: c.moodAfter, score: c.score?.ok ?? null, score_max: c.score?.total ?? null, mistakes: (c.mistakes ?? []).slice(0, 50), feedback: c.feedback?.slice(0, 500) ?? null,
  });
  if (error) console.error("completion not saved", error);
}

let currentAudio: HTMLAudioElement | null = null;
const urlCache = new Map<string, Promise<string>>();

export function stopSpeaking() {
  if (currentAudio) { currentAudio.pause(); currentAudio = null; }
  if (typeof window !== "undefined") window.speechSynthesis?.cancel();
}

export function speak(text: string, rate = 0.9) {
  if (typeof window === "undefined") return;
  stopSpeaking();
  // List markers are sentence boundaries, not commas: a single generated list
  // can accelerate its final item. Reuse standalone clips at the same rate.
  const parts = text.replace(/\s*[—·→]\s*/g, ". ").replace(/\s+/g, " ").trim()
    .match(/[^.!?]+[.!?]*/g)?.map((part) => part.trim()).filter(Boolean)
    .map((part) => /[.!?]$/.test(part) ? part : `${part}.`) ?? [];
  if (!parts.length) return;
  const clips = parts.map((part) => {
    let p = urlCache.get(part);
    if (!p) {
      p = getSpeech({ data: { text: part } }).then((r) => r.url);
      urlCache.set(part, p);
      p.catch(() => urlCache.delete(part));
    }
    return p;
  });
  const audio = new Audio();
  currentAudio = audio;
  Promise.all(clips).then((urls) => {
    let index = 0;
    const playNext = () => {
      if (currentAudio !== audio) return;
      const url = urls[index];
      if (!url) { currentAudio = null; return; }
      audio.src = url;
      audio.playbackRate = rate < 0.85 ? 0.75 : 1;
      audio.play().catch(() => {
        if (currentAudio === audio) browserSpeak(parts.slice(index).join(" "), rate);
      });
    };
    audio.onended = () => { index += 1; setTimeout(playNext, 300); };
    playNext();
  }).catch(() => { if (currentAudio === audio) browserSpeak(parts.join(" "), rate); });
}

function browserSpeak(text: string, rate = 0.9) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  const wasBusy = synth.speaking || synth.pending;
  synth.cancel();
  // Leading pause so engines don't clip the first word; "·" / "→" become natural pauses.
  const clean = text.replace(/[—·→]/g, ",").replace(/\s+/g, " ").trim();
  const voices = synth.getVoices();
  // Prefer a woman's voice (names used by Chrome, iOS/macOS, Android, Windows).
  const female = /female|woman|serena|kate|stephanie|martha|fiona|moira|tessa|karen|samantha|victoria|susan|hazel|libby|sonia|mia|amy|emma|google uk english female|en-gb-x-gba|en-gb-x-gbc|en-gb-x-gbg/i;
  const v = voices.find((x) => x.lang.startsWith("en-GB") && female.test(x.name))
    ?? voices.find((x) => x.lang.startsWith("en") && female.test(x.name))
    ?? voices.find((x) => x.lang.startsWith("en-GB") && /google|natural|premium|enhanced/i.test(x.name))
    ?? voices.find((x) => x.lang.startsWith("en-GB"))
    ?? voices.find((x) => x.lang.startsWith("en"));
  const make = (t: string, vol = 1) => {
    const u = new SpeechSynthesisUtterance(t);
    u.lang = "en-GB"; u.rate = rate; u.pitch = 1; u.volume = vol;
    if (v) u.voice = v;
    return u;
  };
  // Split into sentences so each one is read in full, with a natural pause between.
  const parts = clean.match(/[^.!?]+[.!?]*/g)?.map((x) => x.trim()).filter(Boolean) ?? [clean];
  synth.resume();
  // Silent warm-up utterance: engines clip the first word of the first real utterance.
  setTimeout(() => {
    synth.speak(make("a", 0));
    parts.forEach((t) => synth.speak(make(t)));
  }, wasBusy ? 300 : 150);
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
}
