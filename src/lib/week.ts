const DAY = 86_400_000;
const WIB_OFFSET = 7 * 3_600_000;

/**
 * ISO week (Monday to Sunday) in Jakarta time, e.g. "2026-W52". Ticks are stored
 * per week, so a new week starts unchecked while the SOP itself is untouched.
 */
export function weekId(now: Date = new Date()): string {
  const local = new Date(now.getTime() + WIB_OFFSET);
  const midnight = Date.UTC(
    local.getUTCFullYear(),
    local.getUTCMonth(),
    local.getUTCDate(),
  );
  const isoDay = local.getUTCDay() || 7;
  // The ISO year of a week is the year its Thursday falls in.
  const thursday = new Date(midnight + (4 - isoDay) * DAY);
  const year = thursday.getUTCFullYear();
  const week =
    Math.floor((thursday.getTime() - Date.UTC(year, 0, 1)) / DAY / 7) + 1;
  return `${year}-W${String(week).padStart(2, "0")}`;
}
