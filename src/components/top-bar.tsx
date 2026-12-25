"use client";

import Link from "next/link";
import { useState } from "react";
import { pageUrl, type Selection } from "@/lib/selection";
import type { Connection } from "@/lib/store";
import type { Division, Sop } from "@/lib/types";
import { TimelineSheet } from "./timeline-sheet";
import { Icon } from "./ui";
import type { LiveSlot } from "./use-live-slot";

const CONNECTIONS: Record<Connection, { label: string; dot: string }> = {
  live: { label: "Live", dot: "bg-live" },
  offline: { label: "Offline · will sync", dot: "bg-alert" },
  local: { label: "This device only", dot: "bg-muted" },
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

  return (
    <header className="sticky top-0 z-10 border-b border-line bg-white pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex max-w-lg flex-col gap-2.5 px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          {shown.id === viewer.id ? (
            <Link
              href={pageUrl("/view", { ...selection, show: undefined })}
              className="flex min-h-11 min-w-0 items-center gap-1.5 rounded-[10px] border border-line bg-page px-3"
            >
              <span className="shrink-0 text-xs text-muted">View as</span>
              <span className="truncate text-sm font-semibold">
                {viewer.name}
              </span>
              <Icon name="down" className="size-4" />
            </Link>
          ) : (
            <Link
              href={pageUrl("/dashboard", { ...selection, show: undefined })}
              className="flex min-h-11 items-center gap-1 rounded-[10px] pr-2.5 text-sm font-semibold text-brand"
            >
              <Icon name="back" />
              Dashboard
            </Link>
          )}
          <span
            role="status"
            className="flex shrink-0 items-center gap-1.5 text-xs text-soft"
          >
            <span className={`size-2 rounded-full ${connection.dot}`} />
            {connection.label}
          </span>
        </div>

        {slot && (
          <button
            type="button"
            onClick={() => setChoosing(true)}
            className="flex min-h-13 items-center gap-2.5 rounded-xl border border-now bg-now-tint px-3 py-2 text-left"
          >
            <Icon name="clock" className="size-5 text-now-ink" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-[11px] font-semibold tracking-wide text-now-ink uppercase">
                {live.peeking ? "Peeking · not live" : "Now · set by SC"}
              </span>
              <span className="truncate text-[15px] font-semibold">
                {[slot.label, slot.sub].filter(Boolean).join(" · ")}
              </span>
            </span>
            <span className="text-[13px] font-semibold text-now-ink">
              Change
            </span>
          </button>
        )}
        {live.peeking && (
          <button
            type="button"
            onClick={live.backToLive}
            className="min-h-11 rounded-xl bg-brand-tint px-3 text-sm font-semibold text-brand"
          >
            Back to now: {sop.slots[live.liveIndex].label}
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
