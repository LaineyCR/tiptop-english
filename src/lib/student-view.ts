// What one student sees: shared class missions plus only the bonuses assigned to their own history,
// with days opening one at a time after the previous one is validated.
export type ViewTheme = { id: string; assignedTo?: string | null; planName?: string | null };

export function visibleTo<T extends ViewTheme>(themes: T[], historyId: string) {
  return {
    shared: themes.filter((t) => !t.assignedTo && !t.planName),
    bonuses: themes.filter((t) => !!t.assignedTo && t.assignedTo === historyId),
  };
}

export type DayState = "done" | "next" | "locked";
export function dayStates(days: { day: number }[], done: number[]): { day: number; state: DayState }[] {
  const next = days.find((d) => !done.includes(d.day))?.day;
  return days.map((d) => ({ day: d.day, state: done.includes(d.day) ? "done" : d.day === next ? "next" : "locked" }));
}
