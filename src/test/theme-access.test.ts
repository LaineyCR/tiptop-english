import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ filters: [] as unknown[], publicRow: null as unknown }));
const personalRead = vi.hoisted(() => vi.fn());
vi.mock("@/lib/bonus.functions", () => ({ getStudentTheme: personalRead }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: () => {
  const query = {
    select: () => query,
    eq: (key: string, value: unknown) => { state.filters.push([key, value]); return query; },
    is: (key: string, value: unknown) => { state.filters.push([key, value]); return query; },
    maybeSingle: async () => ({ data: state.publicRow }),
  };
  return query;
} } }));
import { QueryClient } from "@tanstack/react-query";
import { themeQuery } from "@/lib/themes";

beforeEach(() => { state.filters = []; state.publicRow = null; personalRead.mockReset(); });
describe("Mission access after session expiry", () => {
  it("still opens a public class mission after an expired or revoked session", async () => {
    personalRead.mockRejectedValue(new Error("Session expired"));
    state.publicRow = { id: "shared", title: "My habits", title_fr: "Mes habitudes", grade: "5ème", term: 1, pitch_fr: "", days: [] };
    const theme = await new QueryClient().fetchQuery(themeQuery("shared", "expired-token"));
    expect(theme?.title).toBe("My habits");
    expect(state.filters).toContainEqual(["assigned_to", null]);
    expect(state.filters).toContainEqual(["plan_name", null]);
    expect(state.filters).toContainEqual(["status", "published"]);
  });
  it("does not expose a bonus with an expired or revoked session", async () => {
    personalRead.mockRejectedValue(new Error("Session revoked"));
    expect(await new QueryClient().fetchQuery(themeQuery("private", "revoked-token"))).toBeNull();
    expect(state.filters).toContainEqual(["assigned_to", null]);
    expect(state.filters).toContainEqual(["plan_name", null]);
  });
});