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
import { EditableList } from "./editable-list";
import { ImportSop } from "./import-sop";
import { Select } from "./select";

const TABS = [
  { id: "tasks", label: "Tasks" },
  { id: "divisions", label: "Positions" },
  { id: "slots", label: "Timeline" },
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
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === tab}
            onClick={() => setTab(id)}
            className="min-h-11 rounded-[10px] text-sm font-semibold text-soft aria-pressed:bg-white aria-pressed:text-ink"
          >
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
        Import an Excel file, or add positions and a timeline first.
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
        deleteNote="This task is removed from the checklist for good."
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
        deleteNote="This position and all of its tasks are removed for good."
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
          label="Service coordinator (sees everyone, moves the timeline)"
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
      deleteNote="This timeline and every position's tasks in it are removed for good."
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
