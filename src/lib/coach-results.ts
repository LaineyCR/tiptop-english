// Keep each student's completed days with the mission summary they belong to.
export function groupByMission<T extends { theme_id: string }>(rows: T[]) {
  const groups = new Map<string, T[]>();
  rows.forEach((row) => groups.set(row.theme_id, [...(groups.get(row.theme_id) ?? []), row]));
  return groups;
}
