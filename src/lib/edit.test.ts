import { describe, expect, it } from "vitest";
import { addNamed, moveById, removeDivision, removeSlot } from "./edit";
import { badges, tidyCase } from "./names";
import type { Sop } from "./types";

const ids = (list: { id: string }[]) => list.map((entry) => entry.id).join("");
const list = ["a", "b", "c", "d"].map((id) => ({ id }));

describe("moveById", () => {
  it("swaps with the neighbour and stops at the ends", () => {
    expect(ids(moveById(list, "b", 1))).toBe("acbd");
    expect(ids(moveById(list, "a", -1))).toBe("abcd");
    expect(ids(moveById(list, "d", 1))).toBe("abcd");
  });

  it("skips entries that are not shown in the same list", () => {
    const isPeer = ({ id }: { id: string }) => id !== "b";
    expect(ids(moveById(list, "a", 1, isPeer))).toBe("cbad");
  });
});

describe("removing", () => {
  const sop: Sop = {
    divisions: [
      { id: "d1", name: "Satu", coordinator: false },
      { id: "d2", name: "Dua", coordinator: false },
    ],
    slots: [
      { id: "s1", label: "S1", sub: "", group: "" },
      { id: "s2", label: "S2", sub: "", group: "" },
    ],
    items: [
      { id: "a", divisionId: "d1", slotId: "s1", text: "" },
      { id: "b", divisionId: "d2", slotId: "s1", text: "" },
      { id: "c", divisionId: "d2", slotId: "s2", text: "" },
    ],
  };

  it("takes the tasks along with a position or a timeline", () => {
    expect(ids(removeDivision(sop, "d2").items)).toBe("a");
    expect(ids(removeSlot(sop, "s1").items)).toBe("c");
  });
});

describe("names", () => {
  it("gives regions unique ids that are safe in document names", () => {
    const regions = addNamed(addNamed([], "Barat Laut__1"), "Barat laut 1");
    expect(regions.map((r) => r.id)).toEqual(["barat-laut-1", "barat-laut-1-2"]);
  });

  it("only changes text that is all capitals", () => {
    expect(tidyCase("SM MULTIMEDIA")).toBe("SM Multimedia");
    expect(tidyCase("D-DAY")).toBe("D-Day");
    expect(tidyCase("Briefing GMS")).toBe("Briefing GMS");
  });

  it("tells apart positions with the same initials", () => {
    const names = ["SC", "Stageman Kiri", "Stageman Kanan", "Stageman Depan"];
    expect(badges(names.map((name) => ({ id: name, name })))).toEqual({
      SC: "SC",
      "Stageman Kiri": "SKi",
      "Stageman Kanan": "SKa",
      "Stageman Depan": "SD",
    });
  });
});
