import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { importedDaysSchema, parseDays } from "@/lib/mission-schema";
import { ActivityView } from "@/components/Activities";
import { schoolProfileImage, SCHOOL_PROFILE_ID } from "@/lib/school-profile-images";
import draft from "./fixtures/school-profile.json";

vi.mock("@/lib/progress", () => ({ speak: vi.fn(), stopSpeaking: vi.fn() }));
const days = parseDays(draft);

describe("Content-led imported missions", () => {
  it.each([1, 2, 3, 4, 5])("allows %i consecutive days", (length) => {
    const input = Array.from({ length }, (_, i) => ({ ...days[0], day: i + 1 }));
    expect(importedDaysSchema.safeParse(input).success).toBe(true);
  });
  it("rejects filler beyond five days and gaps", () => {
    expect(importedDaysSchema.safeParse(Array.from({ length: 6 }, (_, i) => ({ ...days[0], day: i + 1 }))).success).toBe(false);
    expect(importedDaysSchema.safeParse([{ ...days[0], day: 2 }]).success).toBe(false);
  });
  it("covers singular and plural school habits", () => {
    const vocab = days[1]?.activities.find(a => a.kind === "vocab");
    expect(vocab?.kind).toBe("vocab");
    if (vocab?.kind !== "vocab") throw new Error("Missing chunks");
    expect(vocab.chunks.map(c => c.en)).toEqual([
      "He mostly wears bright colours.", "They mostly wear bright colours.",
      "He usually does his best.", "They usually do their best.",
    ]);
  });
  it("keeps Day 3 oral with no quiz or build activity", () => {
    expect(days[2]?.activities.map(a => a.kind)).toEqual(["bridge", "vocab", "speak"]);
    const a = days[2]?.activities.find(a => a.kind === "vocab");
    expect(a?.kind === "vocab" && a.practiceOnly).toBe(true);
    if (!a) throw new Error("Missing oral practice");
    const done = vi.fn();
    render(<ActivityView a={a} onDone={done} />);
    fireEvent.click(screen.getByRole("button", { name: "À moi de parler →" }));
    expect(done).toHaveBeenCalledWith();
    expect(screen.queryByRole("button", { name: "On joue ! 🎧" })).toBeNull();
  });
  it("keeps recognition games for existing vocabulary activities", () => {
    const a = days[0]?.activities.find(a => a.kind === "vocab");
    if (!a) throw new Error("Missing vocabulary");
    render(<ActivityView a={a} onDone={vi.fn()} />);
    expect(screen.getByRole("button", { name: "On joue ! 🎧" })).toBeTruthy();
  });
  it("gives every daily card a distinct illustration without overriding class missions", () => {
    for (const day of days) {
      for (const a of day.activities) {
        if (a.kind !== "vocab") continue;
        const urls = a.chunks.map(c => schoolProfileImage(SCHOOL_PROFILE_ID, c.en));
        expect(urls.every(Boolean)).toBe(true);
        expect(new Set(urls).size).toBe(urls.length);
        for (const c of a.chunks) expect(schoolProfileImage("survie", c.en)).toBeUndefined();
      }
    }
  });
  it("keeps written questions distinct and build words equal to the answer", () => {
    const prompts: string[] = [];
    for (const day of days) for (const a of day.activities) {
      if (a.kind === "choice") for (const q of a.questions) {
        prompts.push(q.prompt);
        expect(q.options[q.answer]).toBeTruthy();
        expect(new Set(q.options).size).toBe(q.options.length);
      }
      if (a.kind === "build") for (const item of a.items) {
        expect([...item.words].sort()).toEqual(item.answer.split(" ").sort());
      }
    }
    expect(new Set(prompts).size).toBe(prompts.length);
  });
});