"use client";

import Link from "next/link";
import { countDone, sopInWeek, type History } from "@/lib/history";
import { slotName } from "@/lib/names";
import { percent } from "@/lib/progress";
import { pageUrl, type Selection } from "@/lib/selection";
import type { Division, Run, Sop } from "@/lib/types";
import { weekLabel } from "@/lib/week";
import { CoordinatorTabs } from "./coordinator-tabs";
import { useHistory, useWeek } from "./store-provider";
import { BackLink, Completed, Icon, PageBody, ProgressBar } from "./ui";
import { WithSop } from "./with-sop";

export function HistoryScreen() {
  return (
    <WithSop>
      {(selection, sop) => <HistoryPage selection={selection} sop={sop} />}
    </WithSop>
  );
}

function HistoryPage({ selection, sop }: { selection: Selection; sop: Sop }) {
  const history = useHistory(selection, useWeek());
  const { week, ...list } = selection;
  const run = week ? history?.runs[week] : undefined;
  const coordinator = sop.divisions.some(
    (division) => division.id === selection.as && division.coordinator,
  );

  return (
    <div className="flex min-h-dvh flex-col [&>main]:min-h-0 [&>main]:w-full [&>main]:flex-1">
      <PageBody>
        <div className="flex items-center gap-3">
          {week ? (
            <BackLink
              href={pageUrl("/history", list)}
              label="Back to all weeks"
            />
          ) : (
            !coordinator && (
              <BackLink href={pageUrl("/view", list)} label="Back" />
            )
          )}
          <h1 className="text-[22px] font-bold">
            {week ? weekLabel(week) : "Histori"}
          </h1>
        </div>
        {!history ? (
          <p className="text-sm text-muted">Loading…</p>
        ) : !week ? (
          <WeekList selection={list} history={history} sop={sop} />
        ) : run ? (
          <WeekDetail run={run} sop={sopInWeek(history.versions, week, sop)} />
        ) : (
          <p className="text-sm text-muted">Nothing was ticked in this week.</p>
        )}
      </PageBody>
      {coordinator && <CoordinatorTabs selection={list} active="history" />}
    </div>
  );
}

function WeekList({
  selection,
  history,
  sop,
}: {
  selection: Selection;
  history: History;
  sop: Sop;
}) {
  const weeks = Object.keys(history.runs).sort().reverse();
  return (
    <>
      {weeks.length === 0 && (
        <p className="rounded-xl border border-line bg-card p-4 text-sm">
          No past weeks yet
        </p>
      )}
      <ul className="flex flex-col gap-2.5">
        {weeks.map((week) => {
          const { items } = sopInWeek(history.versions, week, sop);
          const { done, total } = countDone(items, history.runs[week].done);
          return (
            <li key={week}>
              <Link
                href={pageUrl("/history", { ...selection, week })}
                className="flex flex-col gap-2 rounded-2xl border border-line bg-card px-4 py-3.5"
              >
                <span className="flex items-center gap-2.5">
                  <span className="flex-1 font-semibold">
                    {weekLabel(week)}
                  </span>
                  <Icon name="forward" className="size-4.5 text-muted" />
                </span>
                <ProgressBar value={percent(done, total)} />
                <Completed done={done} total={total} />
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function WeekDetail({ run, sop }: { run: Run; sop: Sop }) {
  const { done, total } = countDone(sop.items, run.done);
  return (
    <>
      <div className="flex flex-col gap-2">
        <ProgressBar value={percent(done, total)} />
        <Completed done={done} total={total} />
      </div>
      <div className="flex flex-col gap-2.5">
        {sop.divisions.map((division) => (
          <DivisionHistory
            key={division.id}
            division={division}
            sop={sop}
            run={run}
          />
        ))}
      </div>
    </>
  );
}

function DivisionHistory({
  division,
  sop,
  run,
}: {
  division: Division;
  sop: Sop;
  run: Run;
}) {
  const mine = sop.items.filter((item) => item.divisionId === division.id);
  const { done, total } = countDone(mine, run.done);
  return (
    <details className="group rounded-2xl border border-line bg-card">
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-2 px-4 py-2 [&::-webkit-details-marker]:hidden">
        <span className="flex flex-1 flex-col gap-0.5 font-semibold">
          {division.name}
          <Completed done={done} total={total} />
        </span>
        <Icon
          name="down"
          className="size-4.5 text-muted group-open:rotate-180"
        />
      </summary>
      <div className="flex flex-col gap-4 px-4 pb-4">
        {sop.slots.map((slot) => {
          const items = mine.filter((item) => item.slotId === slot.id);
          if (items.length === 0) return null;
          return (
            <section key={slot.id} className="flex flex-col gap-2">
              <h2 className="text-[13px] font-semibold text-muted">
                {slotName(slot)}
              </h2>
              <ul className="flex flex-col gap-2">
                {items.map((item) => (
                  <HistoryItem
                    key={item.id}
                    text={item.text}
                    done={Boolean(run.done[item.id])}
                  />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </details>
  );
}

function HistoryItem({ text, done }: { text: string; done: boolean }) {
  return (
    <li className="flex items-start gap-2.5 text-sm">
      <span
        className={`mt-px flex size-5 shrink-0 items-center justify-center rounded-md border-2 text-white ${
          done ? "border-brand bg-brand" : "border-alert bg-card"
        }`}
      >
        {done && <Icon name="check" className="size-3.5" />}
      </span>
      <span
        className={`min-w-0 break-words whitespace-pre-line ${done ? "text-muted line-through" : ""}`}
      >
        <span className="sr-only">{done ? "Done: " : "Not done: "}</span>
        {text}
      </span>
    </li>
  );
}
