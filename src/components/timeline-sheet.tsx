"use client";

import { useEffect, useRef } from "react";
import { divisionGroups } from "@/lib/progress";
import type { Division, Sop } from "@/lib/types";
import type { LiveSlot } from "./use-live-slot";

export function TimelineSheet({
  sop,
  shown,
  live,
  movesEveryone,
  onClose,
}: {
  sop: Sop;
  shown: Division;
  live: LiveSlot;
  movesEveryone: boolean;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
    dialog.current
      ?.querySelector("input:checked")
      ?.scrollIntoView({ block: "center" });
  }, []);

  const groups = divisionGroups(sop, shown.id, live.index, live.done);
  const note = (slotId: string, index: number) => {
    if (index === live.index) return live.peeking ? "peeking" : "now";
    const group = groups.find((g) => g.slot.id === slotId);
    if (!group) return "";
    if (group.missed > 0) return `${group.missed} missed`;
    if (index < live.index) return "done";
    return group.items.length === 1 ? "1 task" : `${group.items.length} tasks`;
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="timeline-title"
      onClose={onClose}
      onClick={(event) => {
        // The dialog box itself is only hit when the backdrop is tapped.
        if (event.target === event.currentTarget) onClose();
      }}
      className="mx-auto mt-auto mb-0 max-h-[80dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[20px] bg-white text-ink backdrop:bg-ink/45 open:flex"
    >
      <div className="flex items-start gap-3 border-b border-line py-3 pr-3 pl-5">
        <div className="flex flex-1 flex-col gap-1 pt-1.5">
          <h2 id="timeline-title" className="text-lg font-bold">
            Where are we now?
          </h2>
          <p className="text-[13px] text-muted">
            {movesEveryone
              ? "You are SC: picking a slot moves everyone's checklist to it."
              : "Set by the SC for everyone. You can peek at another slot; only your screen changes."}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="min-h-11 rounded-lg px-3 text-sm font-semibold text-brand"
        >
          Close
        </button>
      </div>
      <fieldset className="flex min-h-0 flex-col overflow-y-auto px-3 pt-1.5 pb-[calc(16px+env(safe-area-inset-bottom))]">
        <legend className="sr-only">Timeline</legend>
        {sop.slots.map((slot, index) => {
          const selected = index === live.index;
          return (
            <div key={slot.id}>
              {slot.group !== sop.slots[index - 1]?.group && (
                <p className="px-2 pt-3 pb-1 text-[11px] font-semibold tracking-wide text-muted uppercase">
                  {slot.group}
                </p>
              )}
              <label
                className={`flex min-h-12 items-center gap-2.5 rounded-[10px] border-2 px-2.5 py-2 ${
                  selected ? "border-now bg-now-tint" : "border-transparent"
                }`}
              >
                <input
                  type="radio"
                  name="timeline"
                  checked={selected}
                  onChange={() => {
                    live.pickSlot(slot.id);
                    onClose();
                  }}
                  className="size-5.5 shrink-0 accent-brand"
                />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-sm font-semibold">{slot.label}</span>
                  {slot.sub && (
                    <span className="text-xs text-muted">{slot.sub}</span>
                  )}
                </span>
                <span className="shrink-0 text-xs text-muted">
                  {note(slot.id, index)}
                </span>
              </label>
            </div>
          );
        })}
      </fieldset>
    </dialog>
  );
}
