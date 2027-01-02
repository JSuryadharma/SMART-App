import { expect, it } from "vitest";
import { weekId, weekLabel, weeksAgo } from "./week";

it("changes at Tuesday 00:00 in Jakarta", () => {
  expect(weekId(new Date("2026-12-28T23:59:59+07:00"))).toBe("2026-W52");
  expect(weekId(new Date("2026-12-29T00:00:00+07:00"))).toBe("2026-W53");
});

it("keeps one id for a week that crosses the new year", () => {
  expect(weekId(new Date("2026-12-31T12:00:00+07:00"))).toBe("2026-W53");
  expect(weekId(new Date("2027-01-04T23:00:00+07:00"))).toBe("2026-W53");
  expect(weekId(new Date("2027-01-05T00:00:00+07:00"))).toBe("2027-W01");
});

it("counts back across the new year", () => {
  const now = new Date("2027-01-06T12:00:00+07:00");
  expect([0, 1, 2].map((count) => weeksAgo(count, now))).toEqual([
    "2027-W01",
    "2026-W53",
    "2026-W52",
  ]);
});

it("labels a week with its Tuesday and Monday", () => {
  expect(weekLabel("2026-W52")).toBe("22 Dec – 28 Dec 2026");
  expect(weekLabel("2026-W53")).toBe("29 Dec – 4 Jan 2027");
  expect(weekLabel("2027-W01")).toBe("5 Jan – 11 Jan 2027");
});
