import { expect, it } from "vitest";
import { padWavStart } from "@/lib/audio-padding";

it("adds 300 ms of silence without removing or changing any speech samples", () => {
  const wav = new Uint8Array(48);
  const view = new DataView(wav.buffer);
  const tag = (offset: number, value: string) => wav.set(new TextEncoder().encode(value), offset);
  tag(0, "RIFF"); tag(8, "WAVE"); tag(12, "fmt "); tag(36, "data");
  view.setUint32(4, 40, true); view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, 24000, true); view.setUint32(28, 48000, true);
  view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  view.setUint32(40, 4, true); wav.set([1, 2, 3, 4], 44);
  const padded = padWavStart(wav.buffer);
  expect(padded.length).toBe(48 + 14400);
  expect(padded.slice(44, 14444).every((sample) => sample === 0)).toBe(true);
  expect([...padded.slice(14444)]).toEqual([1, 2, 3, 4]);
  expect(new DataView(padded.buffer).getUint32(40, true)).toBe(14404);
});