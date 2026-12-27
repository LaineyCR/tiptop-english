import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ActivityView, PictureMissionCtx } from "@/components/Activities";
import { Clock } from "@/components/Clock";
import { DAYS, type Day } from "@/lib/mission";
import { importedDaysSchema, parseDays } from "@/lib/mission-schema";
import { SCHOOL_PROFILE_ID, schoolProfileImage } from "@/lib/school-profile-images";
import { shuffleNotSorted } from "@/lib/shuffle";
import draft from "./fixtures/school-profile.json";

vi.mock("@/lib/progress", () => ({ speak: vi.fn(), stopSpeaking: vi.fn() }));

const schoolProfile = parseDays(draft);
const missions: Day[][] = [DAYS, schoolProfile];
const normalise = (value: string) => value.normalize("NFKC").trim().toLowerCase().replace(/[.!?…]+$/g, "").replace(/\s+/g, " ");

afterEach(cleanup);

describe("SPEC compliance", () => {
  it("keeps the illustration rules free of a blue-dominant requirement", () => {
    const spec = readFileSync(resolve(process.cwd(), "SPEC.md"), "utf8");
    const agents = readFileSync(resolve(process.cwd(), "AGENTS.md"), "utf8");
    expect(spec).not.toMatch(/blue-dominant/i);
    expect(agents).not.toMatch(/blue-dominant/i);
    expect(spec).toMatch(/natural, varied colours/i);
    expect(spec).toMatch(/drawn illustrations/i);
  });

  it("allows one to five consecutive content-led days and rejects padding or gaps", () => {
    for (const length of [1, 2, 3, 4, 5]) {
      const days = Array.from({ length }, (_, index) => ({ ...schoolProfile[0]!, day: index + 1 }));
      expect(importedDaysSchema.safeParse(days).success).toBe(true);
    }
    expect(importedDaysSchema.safeParse(Array.from({ length: 6 }, (_, index) => ({ ...schoolProfile[0]!, day: index + 1 }))).success).toBe(false);
    expect(importedDaysSchema.safeParse([{ ...schoolProfile[0]!, day: 2 }]).success).toBe(false);
  });

  it("keeps the French bridge, vocabulary and English practice spiral on every day", () => {
    for (const days of missions) {
      for (const day of days) {
        expect(day.activities[0]?.kind, `Day ${day.day} starts with a French bridge`).toBe("bridge");
        const vocabIndex = day.activities.findIndex((activity) => activity.kind === "vocab");
        expect(vocabIndex, `Day ${day.day} has vocabulary`).toBeGreaterThan(0);
        expect(day.activities.slice(vocabIndex + 1).some((activity) => ["listen", "choice", "build", "speak"].includes(activity.kind)), `Day ${day.day} has practice after vocabulary`).toBe(true);
      }
    }
  });

  it("rejects duplicate choice and sentence-building prompts within and across days", () => {
    for (const days of missions) {
      const seen = new Map<string, string>();
      for (const day of days) {
        for (const activity of day.activities) {
          const prompts = activity.kind === "choice"
            ? activity.questions.map((question) => `choice:${normalise(question.prompt)}`)
            : activity.kind === "build"
              ? activity.items.map((item) => `build:${normalise(item.fr)}`)
              : [];
          for (const prompt of prompts) {
            expect(seen.has(prompt), `Duplicate prompt on day ${day.day}: ${prompt}`).toBe(false);
            seen.set(prompt, `day ${day.day}`);
          }
        }
      }
    }
  });

  it("uses distinct mission-scoped drawn illustrations instead of emoji fallbacks for new content", () => {
    for (const day of schoolProfile) {
      const vocabulary = day.activities.find((activity) => activity.kind === "vocab");
      if (!vocabulary || vocabulary.kind !== "vocab") throw new Error(`Missing vocabulary on day ${day.day}`);
      const urls = vocabulary.chunks.map((chunk) => schoolProfileImage(SCHOOL_PROFILE_ID, chunk.en));
      expect(urls.every((url) => typeof url === "string" && url.startsWith("/__l5e/assets-"))).toBe(true);
      expect(new Set(urls).size).toBe(urls.length);
      const { container, unmount } = render(
        <PictureMissionCtx.Provider value={SCHOOL_PROFILE_ID}>
          <ActivityView a={vocabulary} onDone={vi.fn()} />
        </PictureMissionCtx.Provider>,
      );
      expect(container.querySelectorAll("img")).toHaveLength(vocabulary.chunks.length);
      unmount();
    }
  });

  it("always scrambles sentence-building words instead of showing the answer order", () => {
    for (let length = 2; length <= 10; length += 1) {
      const order = shuffleNotSorted(length, () => 0.999999);
      expect(order).not.toEqual(Array.from({ length }, (_, index) => index));
      expect([...order].sort((a, b) => a - b)).toEqual(Array.from({ length }, (_, index) => index));
    }
  });

  it("draws clocks with numerals, minute marks and two hands rather than clock emojis", () => {
    const { container } = render(<Clock time="8:45" />);
    expect(screen.getByRole("img", { name: "Horloge : 8:45" })).toBeTruthy();
    expect(container.querySelectorAll("text")).toHaveLength(12);
    expect(container.querySelectorAll("line")).toHaveLength(62);
    expect(container.textContent).not.toMatch(/[🕐🕑🕒🕓🕔🕕🕖🕗🕘🕙🕚🕛⏰]/u);
  });
});
