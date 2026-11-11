import { describe, it, expect } from "vitest";
import { PIN_RE, MAX_ATTEMPTS, nameKey } from "@/lib/student-pin";

describe("student secret code", () => {
  it("accepts exactly 4 digits", () => {
    expect(PIN_RE.test("2468")).toBe(true);
    expect(PIN_RE.test("246")).toBe(false);
    expect(PIN_RE.test("24a8")).toBe(false);
  });
  it("treats the same first name with different case/spaces as the same student", () => {
    expect(nameKey("  Margot ")).toBe(nameKey("margot"));
    expect(nameKey("Margot D.")).not.toBe(nameKey("Margot"));
  });
  it("locks after 5 wrong attempts", () => { expect(MAX_ATTEMPTS).toBe(5); });
});
