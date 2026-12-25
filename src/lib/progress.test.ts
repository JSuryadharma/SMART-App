import { describe, expect, it } from "vitest";
import { currentSlotIndex, divisionGroups, percent } from "./progress";
import type { Sop } from "./types";

const slot = (id: string) => ({ id, label: id, sub: "", group: "" });
const item = (id: string, slotId: string, divisionId = "kiri") => ({
  id,
  slotId,
  divisionId,
  text: id,
});
const sop: Sop = {
  divisions: [
    { id: "kiri", name: "Kiri", coordinator: false },
    { id: "sc", name: "SC", coordinator: true },
  ],
  slots: [slot("s1"), slot("s2"), slot("s3"), slot("s4")],
  items: [
    item("a", "s1"),
    item("b", "s1"),
    item("c", "s2"),
    item("d", "s2"),
    item("e", "s2"),
    item("x", "s3", "sc"),
    item("f", "s4"),
  ],
};
const states = (current: number, done: string[]) =>
  Object.fromEntries(
    divisionGroups(
      sop,
      "kiri",
      current,
      Object.fromEntries(done.map((id) => [id, true as const])),
    ).flatMap((g) => g.items.map((row) => [row.item.id, row.state])),
  );

describe("divisionGroups", () => {
  it("flags missed, next, current and upcoming items", () => {
    expect(states(1, ["a", "c"])).toEqual({
      a: "done",
      b: "missed",
      c: "done",
      d: "next",
      e: "current",
      f: "upcoming",
    });
  });

  it("moves 'next' down as items are ticked", () => {
    expect(states(1, ["a", "b", "c", "d"])).toMatchObject({ e: "next" });
  });

  it("leaves out slots where the division has nothing to do", () => {
    const groups = divisionGroups(sop, "kiri", 2, {});
    expect(groups.map((g) => g.slot.id)).toEqual(["s1", "s2", "s4"]);
    expect(groups.map((g) => g.missed)).toEqual([2, 3, 0]);
  });
});

it("starts at the first slot when none is set or it was deleted", () => {
  expect(currentSlotIndex(sop, null)).toBe(0);
  expect(currentSlotIndex(sop, "gone")).toBe(0);
  expect(currentSlotIndex(sop, "s3")).toBe(2);
});

it("counts an empty slot as complete", () => {
  expect(percent(0, 0)).toBe(100);
  expect(percent(1, 3)).toBe(33);
});
