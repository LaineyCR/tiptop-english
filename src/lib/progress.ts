import { useEffect, useState } from "react";

const KEY = "tiptop-go-progress-v1";
export type Progress = { done: number[]; confidence: Record<number, number> };
const empty: Progress = { done: [], confidence: {} };

function read(): Progress {
  try { return { ...empty, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return empty; }
}

export function useProgress() {
  const [p, setP] = useState<Progress>(empty);
  useEffect(() => setP(read()), []);
  const save = (next: Progress) => { localStorage.setItem(KEY, JSON.stringify(next)); setP(next); };
  return {
    progress: p,
    complete: (day: number, confidence: number) => {
      const cur = read();
      save({ done: Array.from(new Set([...cur.done, day])), confidence: { ...cur.confidence, [day]: confidence } });
    },
    reset: () => save(empty),
  };
}

export function speak(text: string, rate = 0.85) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/—/g, ","));
  u.lang = "en-GB";
  u.rate = rate;
  const v = window.speechSynthesis.getVoices().find((x) => x.lang.startsWith("en-GB")) ?? window.speechSynthesis.getVoices().find((x) => x.lang.startsWith("en"));
  if (v) u.voice = v;
  window.speechSynthesis.speak(u);
}
