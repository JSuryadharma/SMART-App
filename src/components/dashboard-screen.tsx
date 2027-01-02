"use client";

import Link from "next/link";
import { divisionGroups, percent } from "@/lib/progress";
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
      pending: (current?.items ?? []).filter((row) => row.state !== "done"),
    };
  });
  const total = rows.reduce((sum, row) => sum + row.total, 0);
  const done = rows.reduce((sum, row) => sum + row.done, 0);
  const behind = rows.filter((row) => row.missed > 0);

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
        <section className="flex flex-col gap-2.5 rounded-2xl border border-line bg-white p-3.5">
          <div className="flex items-baseline justify-between gap-3">
            <h1 className="text-[15px] font-bold">All positions · this slot</h1>
            <span className="text-[13px] text-soft">
              {done} of {total} done
            </span>
          </div>
          <ProgressBar value={percent(done, total)} />
          {behind.length > 0 && (
            <p className="flex items-start gap-2 rounded-[10px] bg-alert-tint p-2.5 text-[13px] leading-snug text-alert-ink">
              <Icon name="warning" className="size-4.5" />
              <span>
                Not done in earlier slots:{" "}
                {behind
                  .map((row) => `${row.division.name} (${row.missed})`)
                  .join(", ")}
              </span>
            </p>
          )}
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
                className={`flex flex-col gap-2 rounded-2xl border bg-white px-3.5 py-3 ${
                  row.missed > 0 ? "border-alert-line" : "border-line"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 text-[15px] font-semibold">
                    {row.division.name}
                  </span>
                  {row.missed > 0 ? (
                    <Chip tone="alert">{row.missed} missed</Chip>
                  ) : row.total === 0 ? (
                    <Chip tone="plain">Nothing now</Chip>
                  ) : row.done === row.total ? (
                    <Chip tone="brand">Done</Chip>
                  ) : (
                    <Chip tone="plain">In progress</Chip>
                  )}
                  <span className="text-[13px] text-soft">
                    {row.done}/{row.total}
                  </span>
                </span>
                <ProgressBar value={percent(row.done, row.total)} />
                {row.pending.slice(0, 2).map(({ item }) => (
                  <span
                    key={item.id}
                    className="block truncate text-[13px] text-soft"
                  >
                    ○ {item.text.split("\n")[0]}
                  </span>
                ))}
                {row.pending.length > 2 && (
                  <span className="text-[13px] text-muted">
                    +{row.pending.length - 2} more
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href={pageUrl("/history", { ...selection, show: undefined })}
          className={`${secondaryButton} text-brand`}
        >
          Past weeks
        </Link>
      </main>
      <CoordinatorTabs selection={selection} active="dashboard" />
    </div>
  );
}
