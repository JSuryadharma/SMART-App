"use client";

import { useState } from "react";
import {
  addItem,
  EMPTY_SOP,
  moveById,
  removeById,
  removeDivision,
  removeSlot,
  replaceById,
} from "@/lib/edit";
import { newId } from "@/lib/names";
import type { Sop, SopKey } from "@/lib/types";
import { useSop, useStore } from "../store-provider";
import { Icon } from "../ui";
import { EditableList } from "./editable-list";
import { ImportSop } from "./import-sop";
import { Select } from "./select";

const TABS = [
  { id: "tasks", label: "Tasks", icon: "tasks" },
  { id: "divisions", label: "Positions", icon: "people" },
  { id: "slots", label: "Timeline", icon: "timeline" },
] as const;

type Change = (edit: (sop: Sop) => Sop) => void;

export function SopEditor({ sopKey, title }: { sopKey: SopKey; title: string }) {
  const { store, report } = useStore();
  const sop = useSop(sopKey);
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("tasks");

  if (sop === undefined) return <p className="text-sm text-muted">Loading…</p>;

  const change: Change = (edit) => {
    store
      .updateSop(sopKey, (saved) => edit(saved ?? EMPTY_SOP))
      .catch(report);
  };

  return (
    <>
      <ImportSop sopKey={sopKey} title={title} current={sop} />
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-line p-1">
        {TABS.map(({ id, label, icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === tab}
            onClick={() => setTab(id)}
            className="flex min-h-13 flex-col items-center justify-center gap-0.5 rounded-[10px] text-xs font-semibold text-soft aria-pressed:bg-card aria-pressed:text-ink"
          >
            <Icon name={icon} />
            {label}
          </button>
        ))}
      </div>
      {tab === "tasks" && <Tasks sop={sop ?? EMPTY_SOP} change={change} />}
      {tab === "divisions" && (
        <Divisions sop={sop ?? EMPTY_SOP} change={change} />
      )}
      {tab === "slots" && <Slots sop={sop ?? EMPTY_SOP} change={change} />}
    </>
  );
}

function Tasks({ sop, change }: { sop: Sop; change: Change }) {
  const [divisionId, setDivisionId] = useState<string>();
  const [slotId, setSlotId] = useState<string>();
  const division =
    sop.divisions.find((d) => d.id === divisionId) ?? sop.divisions[0];
  const slot = sop.slots.find((s) => s.id === slotId) ?? sop.slots[0];

  if (!division || !slot) {
    return (
      <p className="text-sm text-muted">
        No positions or timeline yet
      </p>
    );
  }

  const isShown = (item: Sop["items"][number]) =>
    item.divisionId === division.id && item.slotId === slot.id;

  return (
    <>
      <Select
        label="Position"
        value={division.id}
        options={sop.divisions}
        onChange={setDivisionId}
      />
      <Select
        label="Timeline"
        value={slot.id}
        options={sop.slots.map((s) => ({
          id: s.id,
          name: [s.label, s.sub].filter(Boolean).join(" · "),
        }))}
        onChange={setSlotId}
      />
      <EditableList
        key={`${division.id} ${slot.id}`}
        entries={sop.items.filter(isShown)}
        fields={[{ key: "text", label: "Task", multiline: true }]}
        noun="task"
        deleteNote="Delete this task?"
        onAdd={({ text }) =>
          change((saved) => addItem(saved, division.id, slot.id, text))
        }
        onSave={(id, values) =>
          change((saved) => ({
            ...saved,
            items: replaceById(saved.items, id, values),
          }))
        }
        onMove={(id, step) =>
          change((saved) => ({
            ...saved,
            items: moveById(saved.items, id, step, isShown),
          }))
        }
        onDelete={(id) =>
          change((saved) => ({ ...saved, items: removeById(saved.items, id) }))
        }
      />
    </>
  );
}

function Divisions({ sop, change }: { sop: Sop; change: Change }) {
  const coordinator = sop.divisions.find((d) => d.coordinator);
  return (
    <>
      <EditableList
        entries={sop.divisions}
        fields={[{ key: "name", label: "Position name" }]}
        noun="position"
        deleteNote="Also deletes all of its tasks."
        onAdd={({ name }) =>
          change((saved) => ({
            ...saved,
            divisions: [
              ...saved.divisions,
              { id: newId(), name, coordinator: false },
            ],
          }))
        }
        onSave={(id, values) =>
          change((saved) => ({
            ...saved,
            divisions: replaceById(saved.divisions, id, values),
          }))
        }
        onMove={(id, step) =>
          change((saved) => ({
            ...saved,
            divisions: moveById(saved.divisions, id, step),
          }))
        }
        onDelete={(id) => change((saved) => removeDivision(saved, id))}
      />
      {sop.divisions.length > 0 && (
        <Select
          label="Service coordinator"
          value={coordinator?.id ?? ""}
          options={[{ id: "", name: "Nobody" }, ...sop.divisions]}
          onChange={(id) =>
            change((saved) => ({
              ...saved,
              divisions: saved.divisions.map((d) => ({
                ...d,
                coordinator: d.id === id,
              })),
            }))
          }
        />
      )}
    </>
  );
}

function Slots({ sop, change }: { sop: Sop; change: Change }) {
  return (
    <EditableList
      entries={sop.slots}
      fields={[
        { key: "label", label: "Name" },
        { key: "sub", label: "Detail", optional: true },
        { key: "group", label: "Heading, e.g. D-Day", optional: true },
      ]}
      noun="timeline"
      deleteNote="Also deletes every position's tasks in it."
      onAdd={(values) =>
        change((saved) => ({
          ...saved,
          slots: [...saved.slots, { id: newId(), ...values }],
        }))
      }
      onSave={(id, values) =>
        change((saved) => ({
          ...saved,
          slots: replaceById(saved.slots, id, values),
        }))
      }
      onMove={(id, step) =>
        change((saved) => ({ ...saved, slots: moveById(saved.slots, id, step) }))
      }
      onDelete={(id) => change((saved) => removeSlot(saved, id))}
    />
  );
}
