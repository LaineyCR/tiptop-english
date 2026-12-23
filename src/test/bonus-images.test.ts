import { describe, expect, it } from "vitest";
import { bonusImage } from "@/lib/bonus-images";

describe("Bonus picture scope", () => {
  it("never overrides published class pictures", () => {
    for (const id of [null, "survie", "9fc2ee9e-fde5-4a90-b376-2e5f39ee566a"]) {
      expect(bonusImage(id, "I walk to school.")).toBeUndefined();
      expect(bonusImage(id, "I play football twice a week.")).toBeUndefined();
    }
  });
  it("distinguishes the two walking answers in Margot's speaking draft", () => {
    const id = "a80e5201-e937-4510-9021-213820f186a2";
    const boy = bonusImage(id, "I walk to school.");
    const girl = bonusImage(id, "She usually walks to school.");
    expect(boy).toBeTruthy();
    expect(girl).toBeTruthy();
    expect(boy).not.toBe(girl);
  });
});