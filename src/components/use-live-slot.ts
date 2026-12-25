"use client";

import { useState } from "react";
import { currentSlotIndex } from "@/lib/progress";
import { EMPTY_RUN } from "@/lib/store";
import type { Division, Sop, SopKey } from "@/lib/types";
import { useRun, useStore, useWeek } from "./store-provider";

/**
 * This week's ticks and timeline. The SC moves the timeline for everyone;
 * anyone else only peeks at another slot, until the SC moves on.
 */
export function useLiveSlot(key: SopKey, sop: Sop, viewer: Division) {
  const { store, report } = useStore();
  const week = useWeek();
  const live = useRun(key, week);
  const run = live?.run ?? EMPTY_RUN;
  const liveIndex = currentSlotIndex(sop, run.slotId);
  const [peek, setPeek] = useState<{ from: number; to: string } | null>(null);
  const peekIndex =
    peek?.from === liveIndex
      ? sop.slots.findIndex((slot) => slot.id === peek.to)
      : -1;
  const index = peekIndex === -1 ? liveIndex : peekIndex;

  return {
    loading: !live,
    connection: live?.connection ?? "offline",
    done: run.done,
    index,
    liveIndex,
    peeking: index !== liveIndex,
    pickSlot(slotId: string) {
      if (viewer.coordinator) {
        store.setSlot(key, week, slotId).catch(report);
      } else {
        setPeek({ from: liveIndex, to: slotId });
      }
    },
    backToLive: () => setPeek(null),
    toggle(itemId: string, done: boolean) {
      store.setDone(key, week, itemId, done).catch(report);
    },
  };
}

export type LiveSlot = ReturnType<typeof useLiveSlot>;
