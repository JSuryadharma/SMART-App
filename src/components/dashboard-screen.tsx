"use client";

import Link from "next/link";
import { divisionGroups, percent } from "@/lib/progress";
import { positionIcon } from "@/lib/icons";
import { pageUrl, type Selection } from "@/lib/selection";
import type { Division, Sop } from "@/lib/types";
import { CoordinatorTabs } from "./coordinator-tabs";
import { TopBar } from "./top-bar";
import { Centered, Chip, Icon, ProgressBar, secondaryButton } from "./ui";
import { useLiveSlot } from "./use-live-slot";
import { WithViewer } from "./with-sop";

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
      missed: groups.reduce((sum, group) => sum + group.missed, 0),
      pending: current?.items.find((row) => row.state !== "done"),
    };
  });
  const total = rows.reduce((sum, row) => sum + row.total, 0);
  const done = rows.reduce((sum, row) => sum + row.done, 0);
  const missed = rows.reduce((sum, row) => sum + row.missed, 0);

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
          <div className="flex items-center gap-2.5">
            <Icon name="people" className="size-5 text-muted" />
            <h1 className="flex-1 text-[15px] font-bold">Everyone</h1>
            <MissedCount count={missed} />
            <span className="text-[13px] text-soft">
              {done}/{total}
            </span>
          </div>
          <ProgressBar value={percent(done, total)} />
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
                  row.missed > 0 ? "border-alert-line" : "border-line"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    name={positionIcon(row.division)}
                    className="size-5 text-muted"
                  />
                  <span className="min-w-0 flex-1 text-[15px] font-semibold">
                    {row.division.name}
                  </span>
                  <MissedCount count={row.missed} />
                  {row.total > 0 && row.done === row.total ? (
                    <span className="text-brand-ink">
                      <Icon name="check" />
                      <span className="sr-only">Done</span>
                    </span>
                  ) : (
                    <span className="text-[13px] text-soft">
                      {row.total === 0 ? "–" : `${row.done}/${row.total}`}
                    </span>
                  )}
                </span>
                <ProgressBar value={percent(row.done, row.total)} />
                {row.pending && (
                  <span className="block truncate text-[13px] text-soft">
                    {row.pending.item.text.split("\n")[0]}
                  </span>
                )}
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

function MissedCount({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <Chip tone="alert">
      <Icon name="warning" className="size-3.5" />
      {count}
      <span className="sr-only">missed</span>
    </Chip>
  );
}
