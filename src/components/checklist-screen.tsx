"use client";

import { useEffect, useRef, useState } from "react";
import {
  divisionGroups,
  percent,
  type ItemState,
  type SlotGroup,
} from "@/lib/progress";
import type { Selection } from "@/lib/selection";
import type { Division, Item, Sop } from "@/lib/types";
import { CoordinatorTabs } from "./coordinator-tabs";
import { TopBar } from "./top-bar";
import { Centered, Chip, Icon, ProgressBar } from "./ui";
import { useLiveSlot } from "./use-live-slot";
import { WithViewer } from "./with-sop";

export function ChecklistScreen() {
  return (
    <WithViewer>
      {(selection, sop, viewer) => (
        <Checklist
          key={`${viewer.id} ${selection.show}`}
          selection={selection}
          sop={sop}
          viewer={viewer}
        />
      )}
    </WithViewer>
  );
}

// Stops below the sticky header, which the scroll margins make room for.
function scrollToItem(element: Element | null | undefined) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  element?.scrollIntoView({
    block: "start",
    behavior: still ? "auto" : "smooth",
  });
}

function Checklist({
  selection,
  sop,
  viewer,
}: {
  selection: Selection;
  sop: Sop;
  viewer: Division;
}) {
  const live = useLiveSlot(selection, sop, viewer);
  const shown = sop.divisions.find((d) => d.id === selection.show) ?? viewer;
  const readOnly = shown.id !== viewer.id;
  const groups = divisionGroups(sop, shown.id, live.index, live.done);
  const current = groups.find((group) => group.status === "current");
  const nextId = current?.items.find((row) => row.state === "next")?.item.id;

  const list = useRef<HTMLDivElement>(null);
  const currentSlot = live.loading ? undefined : sop.slots[live.index]?.id;

  // Bring the live slot into view when the screen opens and when the SC moves on.
  useEffect(() => {
    if (!currentSlot) return;
    scrollToItem(
      list.current?.querySelector("[data-next]") ??
        list.current?.querySelector("[data-current]"),
    );
  }, [currentSlot]);

  // After ticking the highlighted item, move on to the one that takes its place.
  const tickedNext = useRef(false);
  useEffect(() => {
    if (!tickedNext.current) return;
    tickedNext.current = false;
    scrollToItem(list.current?.querySelector("[data-next]"));
  }, [nextId]);

  if (live.loading) return <Centered>Loading checklist…</Centered>;

  const total = current?.items.length ?? 0;
  const done = current?.done ?? 0;

  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar
        selection={selection}
        sop={sop}
        viewer={viewer}
        shown={shown}
        live={live}
      >
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between gap-3 text-xs text-soft">
            <span className="truncate">
              {readOnly
                ? `${shown.name} · read only`
                : "Your tasks in this slot"}
            </span>
            <span className="shrink-0">
              {total === 0 ? "Nothing in this slot" : `${done} of ${total} done`}
            </span>
          </div>
          <ProgressBar value={percent(done, total)} />
        </div>
      </TopBar>

      <main
        ref={list}
        className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-2.5 px-3 pt-3 pb-[calc(24px+env(safe-area-inset-bottom))]"
      >
        {groups.map((group) => (
          <SlotCard
            key={group.slot.id}
            group={group}
            readOnly={readOnly}
            onToggle={(item, isDone) => {
              tickedNext.current = isDone && item.id === nextId;
              live.toggle(item.id, isDone);
            }}
          />
        ))}
      </main>
      {viewer.coordinator && !readOnly && (
        <CoordinatorTabs selection={selection} active="checklist" />
      )}
    </div>
  );
}

function SlotCard({
  group,
  readOnly,
  onToggle,
}: {
  group: SlotGroup;
  readOnly: boolean;
  onToggle: (item: Item, done: boolean) => void;
}) {
  const { slot, status, items, done, missed } = group;
  const [expanded, setExpanded] = useState(false);
  const finished = status === "past" && missed === 0;
  const count = `${done}/${items.length}`;

  const border =
    status === "current"
      ? "border-2 border-now"
      : missed > 0
        ? "border border-alert-line"
        : "border border-line";

  return (
    <section
      data-current={status === "current" || undefined}
      className={`scroll-mt-56 rounded-2xl bg-white ${border}`}
    >
      {finished ? (
        <h2>
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
            className="flex min-h-12 w-full items-center gap-2.5 px-3.5 py-2 text-left text-muted"
          >
            <Icon name="check" className="size-4.5 text-brand" />
            <span className="flex-1 text-sm">
              {[slot.label, slot.sub].filter(Boolean).join(" · ")}
            </span>
            <span className="text-xs">{count}</span>
            <Icon name={expanded ? "up" : "down"} className="size-4" />
          </button>
        </h2>
      ) : (
        <div className="flex items-start gap-2 px-3.5 pt-3 pb-1.5">
          <h2 className="flex flex-1 flex-col gap-0.5">
            <span className="text-[15px] font-bold">{slot.label}</span>
            {slot.sub && (
              <span className="text-xs font-normal text-muted">{slot.sub}</span>
            )}
          </h2>
          {status === "current" && <Chip tone="now">Now</Chip>}
          {missed > 0 && <Chip tone="alert">{missed} missed</Chip>}
          <span className="pt-0.5 text-xs text-muted">{count}</span>
        </div>
      )}
      {(!finished || expanded) && (
        <ul className="flex flex-col gap-0.5 px-1.5 pb-2">
          {items.map(({ item, state }) => (
            <ItemRow
              key={item.id}
              item={item}
              state={state}
              readOnly={readOnly}
              onToggle={(isDone) => onToggle(item, isDone)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

const ROW: Record<ItemState, string> = {
  done: "",
  next: "bg-now-tint ring-2 ring-now ring-inset",
  current: "bg-[#fffbeb]",
  missed: "bg-alert-tint",
  upcoming: "",
};

const BOX: Record<ItemState, string> = {
  done: "border-brand bg-brand",
  next: "border-now-ink bg-white",
  current: "border-now-ink bg-white",
  missed: "border-alert bg-white",
  upcoming: "border-[#8b94a1] bg-white",
};

function ItemRow({
  item,
  state,
  readOnly,
  onToggle,
}: {
  item: Item;
  state: ItemState;
  readOnly: boolean;
  onToggle: (done: boolean) => void;
}) {
  const done = state === "done";
  return (
    <li data-next={state === "next" || undefined} className="scroll-mt-64">
      <label
        className={`flex min-h-12 items-start gap-2.5 rounded-[10px] px-2 py-2.5 ${ROW[state]}`}
      >
        <input
          type="checkbox"
          checked={done}
          disabled={readOnly}
          onChange={(event) => onToggle(event.target.checked)}
          className="sr-only"
        />
        <span
          aria-hidden="true"
          className={`-my-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border-2 text-white ${BOX[state]}`}
        >
          {done && <Icon name="check" className="size-4.5" />}
        </span>
        <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
          {state === "next" && (
            <span className="rounded-md bg-now px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-[#3d2800] uppercase">
              Do this next
            </span>
          )}
          {state === "missed" && (
            <span className="rounded-md bg-alert px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">
              Missed
            </span>
          )}
          <span
            className={`text-sm leading-normal break-words whitespace-pre-line ${
              done
                ? "text-muted line-through"
                : state === "upcoming"
                  ? "text-soft"
                  : ""
            }`}
          >
            {item.text}
          </span>
        </span>
      </label>
    </li>
  );
}
