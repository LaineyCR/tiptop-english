import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { getSpeech, audios } = vi.hoisted(() => ({
  getSpeech: vi.fn(async ({ data }: { data: { text: string } }) => ({ url: `audio:${data.text}` })),
  audios: [] as { src: string; playbackRate: number; onended: (() => void) | null; play: ReturnType<typeof vi.fn>; pause: ReturnType<typeof vi.fn> }[],
}));
vi.mock("@/lib/speech.functions", () => ({ getSpeech }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import { speak, stopSpeaking } from "@/lib/progress";
import { DAYS } from "@/lib/mission";
import { parseDays } from "@/lib/mission-schema";

beforeEach(() => {
  vi.useFakeTimers();
  getSpeech.mockClear();
  audios.length = 0;
  vi.stubGlobal("Audio", class {
    src = "";
    playbackRate = 1;
    onended = null;
    play = vi.fn(async () => {});
    pause = vi.fn();
    constructor() { audios.push(this); }
  });
});
afterEach(() => { stopSpeaking(); vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("Spoken examples", () => {
  it("plays the entire Day 3 quiz instruction in one recording at normal speed", async () => {
    const day = parseDays(DAYS).find((d) => d.day === 3);
    const quiz = day?.activities.find((a) => a.kind === "choice");
    if (!quiz || quiz.kind !== "choice" || !quiz.instructionEn) throw new Error("Missing quiz instruction audio");
    speak(`${quiz.title}. ${quiz.instructionEn}`);
    await vi.advanceTimersByTimeAsync(0);
    expect(getSpeech.mock.calls.map(([arg]) => arg.data.text)).toEqual([
      "There is OR there are. Look carefully: one or more? Choose the correct answer.",
    ]);
    expect(audios).toHaveLength(1);
    expect(audios[0]?.playbackRate).toBe(1);
    expect(audios[0]?.play).toHaveBeenCalledTimes(1);
  });
  it("applies continuous normal playback to any future imported example, not only starter sentences", async () => {
    speak("Could you explain the homework, please? · Can I borrow a ruler?");
    await vi.advanceTimersByTimeAsync(0);
    expect(getSpeech.mock.calls.map(([arg]) => arg.data.text)).toEqual([
      "Could you explain the homework, please? Can I borrow a ruler?",
    ]);
    const audio = audios[0];
    if (!audio) throw new Error("No audio created");
    expect(audio.src).toBe("audio:Could you explain the homework, please? Can I borrow a ruler?");
    expect(audio.playbackRate).toBe(1);
    expect(audio.play).toHaveBeenCalledTimes(1);
  });
  it("plays the complete BE series as one continuous recording at normal speed", async () => {
    speak("I'm cold · I'm hot · I'm thirsty · I'm 12");
    await vi.advanceTimersByTimeAsync(0);
    expect(getSpeech.mock.calls.map(([arg]) => arg.data.text)).toEqual(["I'm cold. I'm hot. I'm thirsty. I'm 12."]);
    const audio = audios[0];
    if (!audio) throw new Error("No audio created");
    expect(audio.src).toBe("audio:I'm cold. I'm hot. I'm thirsty. I'm 12.");
    expect(audio.playbackRate).toBe(1);
    expect(audio.play).toHaveBeenCalledTimes(1);
  });
  it("preserves both complete HAVE sentences and the slower listening option", async () => {
    speak("I have a headache · I have a stomachache", 0.7);
    await vi.advanceTimersByTimeAsync(0);
    expect(getSpeech.mock.calls.map(([arg]) => arg.data.text)).toEqual(["I have a headache. I have a stomachache."]);
    const audio = audios[0];
    if (!audio) throw new Error("No audio created");
    expect(audio.src).toBe("audio:I have a headache. I have a stomachache.");
    expect(audio.playbackRate).toBe(0.75);
  });
  it("does not continue a list after playback is stopped", async () => {
    speak("First example · Last example");
    await vi.advanceTimersByTimeAsync(0);
    const audio = audios[0];
    if (!audio) throw new Error("No audio created");
    audio.onended?.();
    stopSpeaking();
    await vi.advanceTimersByTimeAsync(1000);
    expect(audio.play).toHaveBeenCalledTimes(1);
  });
  it("never switches to a browser voice when recorded audio fails", async () => {
    const fallback = vi.fn();
    vi.stubGlobal("speechSynthesis", { cancel: vi.fn(), speak: fallback, getVoices: () => [], resume: vi.fn() });
    getSpeech.mockRejectedValueOnce(new Error("Audio unavailable"));
    speak("A new example.");
    await vi.advanceTimersByTimeAsync(1000);
    expect(fallback).not.toHaveBeenCalled();
    expect(audios[0]?.play).not.toHaveBeenCalled();
  });
});