import { beforeEach, describe, expect, it, vi } from "vitest";
import { dayStates, visibleTo } from "@/lib/student-view";

const state = vi.hoisted(() => ({ rows: [] as unknown[], error: null as unknown, deleted: [] as string[] }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: (table: string) => {
  const q: any = { update: () => q, delete: () => { state.deleted.push(table); return q; }, eq: () => q, select: async () => ({ data: state.rows, error: state.error }), then: (ok: (v: unknown) => unknown) => ok({ error: null }) };
  return q;
} } }));
import { resetCode } from "@/lib/student-admin.server";

describe("coach view of one student", () => {
  const themes = [
    { id: "class", assignedTo: null, planName: null },
    { id: "margot-bonus", assignedTo: "margot", planName: "Margot’s plan" },
    { id: "unassigned-plan", assignedTo: null, planName: "Plan" },
  ];
  it("shows shared missions and only the student's own bonuses", () => {
    expect(visibleTo(themes, "margot").bonuses.map((t) => t.id)).toEqual(["margot-bonus"]);
    expect(visibleTo(themes, "cataleya").bonuses).toEqual([]);
    expect(visibleTo(themes, "cataleya").shared.map((t) => t.id)).toEqual(["class"]);
  });
  it("opens Day 1 only, then the day after the last validated one", () => {
    const days = [{ day: 1 }, { day: 2 }, { day: 3 }];
    expect(dayStates(days, []).map((d) => d.state)).toEqual(["next", "locked", "locked"]);
    expect(dayStates(days, [1]).map((d) => d.state)).toEqual(["done", "next", "locked"]);
    expect(dayStates(days, [1, 2, 3]).map((d) => d.state)).toEqual(["done", "done", "done"]);
  });
});

describe("coach code reset", () => {
  beforeEach(() => { state.rows = []; state.error = null; state.deleted = []; });
  it("reports when no saved code matched instead of claiming success", async () => {
    expect(await resetCode("Nobody")).toEqual({ found: false });
  });
  it("confirms a real reset and signs the student out", async () => {
    state.rows = [{ name_key: "lainey" }];
    expect(await resetCode(" Lainey ")).toEqual({ found: true });
    expect(state.deleted).toContain("student_sessions");
  });
  it("fails loudly when the code could not be changed", async () => {
    state.error = { message: "boom" };
    await expect(resetCode("Lainey")).rejects.toThrow();
  });
});
