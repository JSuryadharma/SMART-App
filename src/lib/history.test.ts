import { expect, it } from "vitest";
import { countDone, sopInWeek } from "./history";
import type { Sop } from "./types";

const sop = (...ids: string[]): Sop => ({
  divisions: [],
  slots: [],
  items: ids.map((id) => ({ id, divisionId: "d", slotId: "s", text: id })),
});

it("shows each week with the SOP it had, whatever was edited later", () => {
  const first = sop("a");
  const second = sop("a", "b");
  const current = sop("c");
  // Edited in week 51 and again in week 01 of the next year.
  const versions = { "2026-W53": second, "2026-W50": first };
  expect(sopInWeek(versions, "2026-W49", current)).toBe(first);
  expect(sopInWeek(versions, "2026-W50", current)).toBe(first);
  expect(sopInWeek(versions, "2026-W51", current)).toBe(second);
  expect(sopInWeek(versions, "2026-W53", current)).toBe(second);
  expect(sopInWeek(versions, "2027-W01", current)).toBe(current);
});

it("ignores ticks of tasks that are no longer in the SOP", () => {
  expect(countDone(sop("a", "b").items, { a: true, gone: true })).toEqual({
    done: 1,
    total: 2,
  });
});
