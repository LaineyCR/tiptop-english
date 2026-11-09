import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { getSpeech, audios } = vi.hoisted(() => ({
  getSpeech: vi.fn(async ({ data }: { data: { text: string } }) => ({ url: `audio:${data.text}` })),
  audios: [] as { src: string; playbackRate: number; onended: (() => void) | null; play: ReturnType<typeof vi.fn>; pause: ReturnType<typeof vi.fn> }[],
}));
vi.mock("@/lib/speech.functions", () => ({ getSpeech }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import { speak, stopSpeaking } from "@/lib/progress";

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
  it("plays every BE sentence separately at normal speed, with a pause before the last sentence", async () => {
    speak("I'm cold · I'm hot · I'm thirsty · I'm 12");
    await vi.advanceTimersByTimeAsync(0);
    expect(getSpeech.mock.calls.map(([arg]) => arg.data.text)).toEqual(["I'm cold.", "I'm hot.", "I'm thirsty.", "I'm 12."]);
    const audio = audios[0];
    if (!audio) throw new Error("No audio created");
    expect(audio.src).toBe("audio:I'm cold.");
    for (const sentence of ["I'm hot.", "I'm thirsty.", "I'm 12."]) {
      audio.onended?.();
      await vi.advanceTimersByTimeAsync(299);
      expect(audio.src).not.toBe(`audio:${sentence}`);
      await vi.advanceTimersByTimeAsync(1);
      expect(audio.src).toBe(`audio:${sentence}`);
      expect(audio.playbackRate).toBe(1);
    }
  });
  it("preserves both complete HAVE sentences and the slower listening option", async () => {
    speak("I have a headache · I have a stomachache", 0.7);
    await vi.advanceTimersByTimeAsync(0);
    expect(getSpeech.mock.calls.map(([arg]) => arg.data.text)).toEqual(["I have a headache.", "I have a stomachache."]);
    const audio = audios[0];
    if (!audio) throw new Error("No audio created");
    audio.onended?.();
    await vi.advanceTimersByTimeAsync(300);
    expect(audio.src).toBe("audio:I have a stomachache.");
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
});