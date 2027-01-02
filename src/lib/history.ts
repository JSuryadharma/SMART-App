import type { Run, Sop } from "./types";

/**
 * Past weeks of one SOP, keyed by week id. When an SOP is edited, the version
 * from before the edit is saved under the week before, so `versions` holds the
 * SOP as it was up to and including that week.
 */
export type History = {
  runs: Record<string, Run>;
  versions: Record<string, Sop>;
};

/** How many past weeks can be opened. Older ones stay stored. */
export const HISTORY_WEEKS = 26;

/** The SOP as it was at the end of `week`. */
export function sopInWeek(
  versions: History["versions"],
  week: string,
  current: Sop,
): Sop {
  const saved = Object.keys(versions)
    .filter((through) => through >= week)
    .sort()[0];
  return saved ? versions[saved] : current;
}

export function countDone(
  items: Sop["items"],
  done: Run["done"],
): { done: number; total: number } {
  return {
    done: items.filter((item) => done[item.id]).length,
    total: items.length,
  };
}
