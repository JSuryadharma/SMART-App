import type { Item, Run, Slot, Sop } from "./types";

export type SlotStatus = "past" | "current" | "upcoming";
export type ItemState = "done" | "next" | "current" | "missed" | "upcoming";

export type SlotGroup = {
  slot: Slot;
  status: SlotStatus;
  items: { item: Item; state: ItemState }[];
  done: number;
  missed: number;
};

/** The live slot, or the first one before the SC has picked any this week. */
export function currentSlotIndex(sop: Sop, slotId: string | null): number {
  return Math.max(
    0,
    sop.slots.findIndex((slot) => slot.id === slotId),
  );
}

/** One division's checklist, slot by slot. Slots with nothing to do are left out. */
export function divisionGroups(
  sop: Sop,
  divisionId: string,
  current: number,
  done: Run["done"],
): SlotGroup[] {
  const mine = sop.items.filter((item) => item.divisionId === divisionId);
  let nextFound = false;

  return sop.slots.flatMap((slot, index) => {
    const items = mine.filter((item) => item.slotId === slot.id);
    if (items.length === 0) return [];
    const status: SlotStatus =
      index < current ? "past" : index === current ? "current" : "upcoming";

    const rows = items.map((item) => {
      let state: ItemState;
      if (done[item.id]) state = "done";
      else if (status === "past") state = "missed";
      else if (status === "upcoming") state = "upcoming";
      else if (nextFound) state = "current";
      else {
        state = "next";
        nextFound = true;
      }
      return { item, state };
    });

    return [
      {
        slot,
        status,
        items: rows,
        done: rows.filter((row) => row.state === "done").length,
        missed: rows.filter((row) => row.state === "missed").length,
      },
    ];
  });
}

export function percent(done: number, total: number): number {
  return total === 0 ? 100 : Math.round((100 * done) / total);
}
