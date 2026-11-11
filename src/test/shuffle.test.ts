import { describe, expect, it } from "vitest";
import { shuffleNotSorted } from "@/lib/shuffle";
describe("Remets dans l'ordre", () => {
  it("never shows the words already in the correct order", () => {
    for (let n = 2; n <= 10; n++) for (let t = 0; t < 200; t++) {
      const o = shuffleNotSorted(n);
      expect([...o].sort((a, b) => a - b)).toEqual([...Array(n).keys()]);
      expect(o).not.toEqual([...Array(n).keys()]);
    }
  });
  it("still scrambles when randomness keeps returning the original order", () => {
    expect(shuffleNotSorted(3, () => 0.999)).not.toEqual([0, 1, 2]);
  });
});
