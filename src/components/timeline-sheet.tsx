"use client";

import { useEffect, useRef, useState } from "react";
import { countDone } from "@/lib/history";
import type { Division, Slot, Sop } from "@/lib/types";
import { Chip, Icon, primaryButton } from "./ui";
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
  const [picked, setPicked] = useState(live.index);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
    dialog.current
      ?.querySelector("input:checked")
      ?.closest("label")
      ?.scrollIntoView({ block: "center" });
  }, []);

  // The SC decides for everyone, so they see everyone's progress.
  const items = movesEveryone
    ? sop.items
    : sop.items.filter((item) => item.divisionId === shown.id);
  const target = sop.slots[picked];
  const unchanged = picked === live.index;

  return (
    <dialog
      ref={dialog}
      aria-labelledby="timeline-title"
      onClose={onClose}
      onClick={(event) => {
        // The dialog box itself is only hit when the backdrop is tapped.
        if (event.target === event.currentTarget) onClose();
      }}
      className="mx-auto mt-auto mb-0 max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[20px] bg-card text-ink backdrop:bg-black/55 open:flex"
    >
      <div className="flex shrink-0 items-center gap-3 border-b border-line py-2 pr-3 pl-5">
        <h2
          id="timeline-title"
          className="flex flex-1 items-center gap-2 text-lg font-bold"
        >
          <Icon name="timeline" />
          Timeline
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="min-h-11 rounded-lg px-3 text-sm font-semibold text-brand-ink"
        >
          Close
        </button>
      </div>

      <div className="relative min-h-0 overflow-y-auto">
        <fieldset className="px-3 pt-1 pb-3">
          <legend className="sr-only">Timeline</legend>
          {sop.slots.map((slot, index) => (
            <div key={slot.id}>
              {slot.group !== sop.slots[index - 1]?.group && (
                <p className="px-2 pt-3 pb-1 text-[11px] font-semibold tracking-wide text-muted uppercase">
                  {slot.group}
                </p>
              )}
              <SlotOption
                slot={slot}
                progress={countDone(
                  items.filter((item) => item.slotId === slot.id),
                  live.done,
                )}
                past={index < live.liveIndex}
                isLive={index === live.liveIndex}
                picked={index === picked}
                onPick={() => setPicked(index)}
              />
            </div>
          ))}
        </fieldset>
      </div>

      <div className="shrink-0 border-t border-line px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))]">
        <button
          type="button"
          disabled={unchanged}
          onClick={() => {
            live.pickSlot(target.id);
            onClose();
          }}
          className={`${primaryButton} w-full py-2 leading-tight`}
        >
          {unchanged
            ? "Pick a slot"
            : movesEveryone
              ? `Move everyone to ${target.label}`
              : `View ${target.label}`}
        </button>
      </div>
    </dialog>
  );
}

function SlotOption({
  slot,
  progress: { done, total },
  past,
  isLive,
  picked,
  onPick,
}: {
  slot: Slot;
  progress: { done: number; total: number };
  past: boolean;
  isLive: boolean;
  picked: boolean;
  onPick: () => void;
}) {
  const complete = total > 0 && done === total;
  const missed = past ? total - done : 0;
  return (
    <label
      className={`flex min-h-14 items-center gap-3 rounded-xl border-2 px-2.5 py-2 ${
        picked
          ? "border-brand bg-brand-tint"
          : isLive
            ? "border-now bg-now-tint"
            : "border-transparent"
      }`}
    >
      <input
        type="radio"
        name="timeline"
        checked={picked}
        onChange={onPick}
        className="size-5.5 shrink-0 accent-brand"
      />
      <span className="flex min-w-0 flex-1 flex-col">
        <span
          className={`text-[15px] font-semibold ${past && !picked ? "text-muted" : ""}`}
        >
          {slot.label}
        </span>
        {slot.sub && <span className="text-xs text-muted">{slot.sub}</span>}
      </span>
      {isLive && <Chip tone="now">Now</Chip>}
      {missed > 0 && (
        <Chip tone="alert">
          <Icon name="warning" className="size-3.5" />
          {missed}
          <span className="sr-only">missed</span>
        </Chip>
      )}
      {complete ? (
        <span className="text-brand-ink">
          <Icon name="check" />
          <span className="sr-only">All done</span>
        </span>
      ) : (
        missed === 0 &&
        total > 0 && (
          <span className="shrink-0 text-xs text-muted">
            {done}/{total}
          </span>
        )
      )}
    </label>
  );
}
