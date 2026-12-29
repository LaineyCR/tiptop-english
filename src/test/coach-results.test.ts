import { describe, expect, it } from "vitest";
import { groupByMission } from "@/lib/coach-results";

describe("coach mission results", () => {
  it("keeps each completed day under its own mission summary", () => {
    const rows = [
      { id: "habits-2", theme_id: "habits" },
      { id: "survie-5", theme_id: "survie" },
      { id: "habits-1", theme_id: "habits" },
    ];

    const groups = [...groupByMission(rows)];

    expect(groups.map(([themeId]) => themeId)).toEqual(["habits", "survie"]);
    expect(groups[0]?.[1].map((row) => row.id)).toEqual(["habits-2", "habits-1"]);
    expect(groups[1]?.[1].map((row) => row.id)).toEqual(["survie-5"]);
  });
});
