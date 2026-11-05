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

export function speak(text: string, rate = 0.9) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  const wasBusy = synth.speaking || synth.pending;
  synth.cancel();
  // Leading pause so engines don't clip the first word; "·" / "→" become natural pauses.
  const clean = text.replace(/[—·→]/g, ",").replace(/\s+/g, " ").trim();
  const u = new SpeechSynthesisUtterance(clean);
  u.lang = "en-GB";
  u.rate = rate;
  u.pitch = 1;
  const voices = synth.getVoices();
  // Prefer a woman's voice (names used by Chrome, iOS/macOS, Android, Windows).
  const female = /female|woman|serena|kate|stephanie|martha|fiona|moira|tessa|karen|samantha|victoria|susan|hazel|libby|sonia|mia|amy|emma|google uk english female|en-gb-x-gba|en-gb-x-gbc|en-gb-x-gbg/i;
  const v = voices.find((x) => x.lang.startsWith("en-GB") && female.test(x.name))
    ?? voices.find((x) => x.lang.startsWith("en") && female.test(x.name))
    ?? voices.find((x) => x.lang.startsWith("en-GB") && /google|natural|premium|enhanced/i.test(x.name))
    ?? voices.find((x) => x.lang.startsWith("en-GB"))
    ?? voices.find((x) => x.lang.startsWith("en"));
  if (v) u.voice = v;
  synth.resume();
  // Speaking right after cancel() makes Chrome/Safari drop the start of the sentence.
  setTimeout(() => synth.speak(u), wasBusy ? 250 : 80);
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
}
