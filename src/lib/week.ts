const DAY = 86_400_000;
const WIB_OFFSET = 7 * 3_600_000;

/**
 * Week from Tuesday to Monday in Jakarta time, e.g. "2026-W52", numbered like
 * the ISO week its Tuesday falls in. Ticks are stored per week, so a new week
 * starts unchecked while the SOP and the weeks before it stay as they are.
 */
export function weekId(now: Date = new Date()): string {
  // A day back, a week that starts on Tuesday lines up with one that starts on
  // Monday, which is what ISO weeks do.
  const local = new Date(now.getTime() + WIB_OFFSET - DAY);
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

/** The id of the week `count` weeks before the one `now` is in. */
export function weeksAgo(count: number, now: Date = new Date()): string {
  return weekId(new Date(now.getTime() - count * 7 * DAY));
}

/** First and last day of a week, e.g. "22 Dec – 28 Dec 2026". */
export function weekLabel(id: string): string {
  const [year, week] = id.split("-W").map(Number);
  // January 4th is always in ISO week 1.
  const january4 = Date.UTC(year, 0, 4);
  const firstMonday = january4 - ((new Date(january4).getUTCDay() + 6) % 7) * DAY;
  const tuesday = firstMonday + ((week - 1) * 7 + 1) * DAY;
  const format = (time: number, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(
      time,
    );
  const dayMonth = { day: "numeric", month: "short" } as const;
  return `${format(tuesday, dayMonth)} – ${format(tuesday + 6 * DAY, { ...dayMonth, year: "numeric" })}`;
}
