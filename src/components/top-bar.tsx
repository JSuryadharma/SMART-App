"use client";

import Link from "next/link";
import { useState } from "react";
import { pageUrl, type Selection } from "@/lib/selection";
import type { Connection } from "@/lib/store";
import type { Division, Slot, Sop } from "@/lib/types";
import { ThemeToggle } from "./theme-toggle";
import { TimelineSheet } from "./timeline-sheet";
import { Icon } from "./ui";
import type { LiveSlot } from "./use-live-slot";

const CONNECTIONS: Record<Connection, { label: string; dot: string }> = {
  live: { label: "Live", dot: "bg-live" },
  offline: { label: "Offline", dot: "bg-alert" },
  local: { label: "This device", dot: "bg-muted" },
};

export function TopBar({
  selection,
  sop,
  viewer,
  shown,
  live,
  children,
}: {
  selection: Selection;
  sop: Sop;
  viewer: Division;
  /** Whose list is on screen; differs from the viewer when the SC opens one. */
  shown: Division;
  live: LiveSlot;
  children?: React.ReactNode;
}) {
  const [choosing, setChoosing] = useState(false);
  const slot = sop.slots[live.index];
  const connection = CONNECTIONS[live.connection];
  const current = slot && (
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="text-[11px] font-semibold tracking-wide text-now-ink uppercase">
        {live.peeking ? "Peeking" : "Now"} · {live.index + 1} of{" "}
        {sop.slots.length}
      </span>
      <span className="truncate text-[15px] font-semibold">
        {[slot.label, slot.sub].filter(Boolean).join(" · ")}
      </span>
    </span>
  );

  return (
    <header className="sticky top-0 z-10 border-b border-line bg-card pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex max-w-lg flex-col gap-2.5 px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          {shown.id === viewer.id ? (
            <Link
              href={pageUrl("/view", { ...selection, show: undefined })}
              className="flex min-h-11 min-w-0 items-center gap-1.5 rounded-[10px] border border-line bg-page px-3"
            >
              <span className="sr-only">View as</span>
              <span className="truncate text-sm font-semibold">
                {viewer.name}
              </span>
              <Icon name="down" className="size-4" />
            </Link>
          ) : (
            <Link
              href={pageUrl("/dashboard", { ...selection, show: undefined })}
              className="flex min-h-11 items-center gap-1 rounded-[10px] pr-2.5 text-sm font-semibold text-brand-ink"
            >
              <Icon name="back" />
              Dashboard
            </Link>
          )}
          <span className="flex shrink-0 items-center gap-2.5">
            <span
              role="status"
              className="flex items-center gap-1.5 text-xs text-soft"
            >
              <span className={`size-2 rounded-full ${connection.dot}`} />
              {connection.label}
            </span>
            <ThemeToggle />
          </span>
        </div>

        {slot && viewer.coordinator && (
          <>
            <div className="flex items-stretch gap-1.5">
              <StepButton
                icon="back"
                action="Back to"
                target={sop.slots[live.index - 1]}
                onPick={live.pickSlot}
              />
              <div className="flex min-h-14 min-w-0 flex-1 items-center rounded-xl border border-now bg-now-tint px-3 py-2">
                {current}
              </div>
              <StepButton
                icon="forward"
                action="Next:"
                target={sop.slots[live.index + 1]}
                onPick={live.pickSlot}
              />
            </div>
            <button
              type="button"
              onClick={() => setChoosing(true)}
              className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-now px-3 font-semibold text-on-now"
            >
              <Icon name="timeline" />
              Set timeline
            </button>
          </>
        )}
        {slot && !viewer.coordinator && (
          <button
            type="button"
            onClick={() => setChoosing(true)}
            className="flex min-h-14 items-center gap-2.5 rounded-xl border border-now bg-now-tint px-3 py-2 text-left"
          >
            <Icon name="timeline" className="size-5 text-now-ink" />
            {current}
            <Icon name="down" className="size-5 text-now-ink" />
            <span className="sr-only">Open timeline</span>
          </button>
        )}
        {live.peeking && (
          <button
            type="button"
            onClick={live.backToLive}
            className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-tint px-3 text-sm font-semibold text-brand-ink"
          >
            <Icon name="timeline" />
            Now: {sop.slots[live.liveIndex].label}
          </button>
        )}
        {children}
      </div>
      {choosing && (
        <TimelineSheet
          sop={sop}
          shown={shown}
          live={live}
          movesEveryone={viewer.coordinator}
          onClose={() => setChoosing(false)}
        />
      )}
    </header>
  );
}

/** Moves everyone one slot along, without opening the timeline. */
function StepButton({
  icon,
  action,
  target,
  onPick,
}: {
  icon: "back" | "forward";
  action: string;
  target: Slot | undefined;
  onPick: (slotId: string) => void;
}) {
  return (
    <button
      type="button"
      disabled={!target}
      aria-label={target ? `${action} ${target.label}` : "No more slots"}
      onClick={() => target && onPick(target.id)}
      className="flex w-12 shrink-0 items-center justify-center rounded-xl bg-now text-on-now disabled:bg-line disabled:text-muted"
    >
      <Icon name={icon} className="size-6" />
    </button>
  );
}
