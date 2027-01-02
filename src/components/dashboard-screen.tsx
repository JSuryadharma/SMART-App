"use client";

import Link from "next/link";
import { slotName } from "@/lib/names";
import { divisionGroups, percent, type SlotGroup } from "@/lib/progress";
import { pageUrl, type Selection } from "@/lib/selection";
import type { Division, Sop } from "@/lib/types";
import { CoordinatorTabs } from "./coordinator-tabs";
import { TopBar } from "./top-bar";
import {
  Centered,
  Completed,
  Icon,
  MissedChip,
  ProgressBar,
  secondaryButton,
} from "./ui";
import { useLiveSlot } from "./use-live-slot";
import { WithViewer } from "./with-sop";

const MISSED_SLOTS = 3;

export function DashboardScreen() {
  return (
    <WithViewer>
      {(selection, sop, viewer) => (
        <Dashboard selection={selection} sop={sop} viewer={viewer} />
      )}
    </WithViewer>
  );
}

function Dashboard({
  selection,
  sop,
  viewer,
}: {
  selection: Selection;
  sop: Sop;
  viewer: Division;
}) {
  const live = useLiveSlot(selection, sop, viewer);
  if (live.loading) return <Centered>Loading dashboard…</Centered>;

  const rows = sop.divisions.map((division) => {
    const groups = divisionGroups(sop, division.id, live.index, live.done);
    const current = groups.find((group) => group.status === "current");
    return {
      division,
      total: current?.items.length ?? 0,
      done: current?.done ?? 0,
      missed: groups.filter((group) => group.missed > 0).reverse(),
      pending: current?.items.find((row) => row.state !== "done"),
    };
  });
  const total = rows.reduce((sum, row) => sum + row.total, 0);
  const done = rows.reduce((sum, row) => sum + row.done, 0);

  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar
        selection={selection}
        sop={sop}
        viewer={viewer}
        shown={viewer}
        live={live}
      />
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-2.5 px-3 pt-3 pb-6">
        <section className="flex flex-col gap-2.5 rounded-2xl border border-line bg-card p-3.5">
          <h1 className="text-[15px] font-bold">Everyone</h1>
          <ProgressBar value={percent(done, total)} />
          <Completed done={done} total={total} />
        </section>

        <ul className="flex flex-col gap-2.5">
          {rows.map((row) => (
            <li key={row.division.id}>
              <Link
                href={pageUrl("/checklist", {
                  ...selection,
                  show:
                    row.division.id === viewer.id ? undefined : row.division.id,
                })}
                className={`flex flex-col gap-2 rounded-2xl border bg-card px-3.5 py-3 ${
                  row.missed.length > 0 ? "border-alert-line" : "border-line"
                }`}
              >
                <span className="text-[15px] font-semibold">
                  {row.division.name}
                </span>
                <ProgressBar value={percent(row.done, row.total)} />
                <Completed done={row.done} total={row.total} />
                {row.pending && (
                  <span className="block truncate text-[13px] text-soft">
                    {row.pending.item.text.split("\n")[0]}
                  </span>
                )}
                {row.missed.length > 0 && <MissedSlots groups={row.missed} />}
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href={pageUrl("/history", { ...selection, show: undefined })}
          className={`${secondaryButton} text-brand-ink`}
        >
          <Icon name="history" />
          Histori
        </Link>
      </main>
      <CoordinatorTabs selection={selection} active="dashboard" />
    </div>
  );
}

/** The latest slots this position left tasks undone in, newest first. */
function MissedSlots({ groups }: { groups: SlotGroup[] }) {
  const hidden = groups.length - MISSED_SLOTS;
  return (
    <span className="flex flex-col gap-1.5 border-t border-line pt-2">
      {groups.slice(0, MISSED_SLOTS).map(({ slot, missed }) => (
        <span key={slot.id} className="flex items-center gap-2">
          <span className="min-w-0 flex-1 truncate text-[13px] text-soft">
            {slotName(slot)}
          </span>
          <MissedChip count={missed} />
        </span>
      ))}
      {hidden > 0 && (
        <span className="text-xs text-muted">
          +{hidden} earlier {hidden === 1 ? "timeline" : "timelines"}
        </span>
      )}
    </span>
  );
}
