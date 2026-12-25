import { expect, it } from "vitest";
import { weekId } from "./week";

it("changes at Monday 00:00 in Jakarta", () => {
  expect(weekId(new Date("2026-12-27T23:59:00+07:00"))).toBe("2026-W52");
  expect(weekId(new Date("2026-12-28T00:00:00+07:00"))).toBe("2026-W53");
});

it("keeps one id for a week that crosses the new year", () => {
  expect(weekId(new Date("2026-12-31T12:00:00+07:00"))).toBe("2026-W53");
  expect(weekId(new Date("2027-01-03T12:00:00+07:00"))).toBe("2026-W53");
  expect(weekId(new Date("2027-01-04T00:00:00+07:00"))).toBe("2027-W01");
});
