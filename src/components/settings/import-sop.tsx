"use client";

import { useState } from "react";
import { keepIds, sheetToSop, type Sheet } from "@/lib/sheet";
import type { Sop, SopKey } from "@/lib/types";
import { readWorkbook } from "@/lib/xlsx";
import { useStore } from "../store-provider";
import { secondaryButton } from "../ui";
import { Select } from "./select";

type Status =
  | { step: "idle"; message?: string; failed?: boolean }
  | { step: "reading" | "saving" }
  | { step: "review"; fileName: string; sheets: Sheet[]; index: number };

export function ImportSop({
  sopKey,
  title,
  current,
}: {
  sopKey: SopKey;
  title: string;
  current: Sop | null;
}) {
  const { store, report } = useStore();
  const [status, setStatus] = useState<Status>({ step: "idle" });

  async function read(file: File) {
    setStatus({ step: "reading" });
    try {
      const sheets = await readWorkbook(await file.arrayBuffer());
      setStatus(
        sheets.length > 0
          ? { step: "review", fileName: file.name, sheets, index: 0 }
          : {
              step: "idle",
              failed: true,
              message:
                "No checklist found. Row 1 needs the position names from column B, and column A the timeline.",
            },
      );
    } catch (error) {
      console.error(error);
      setStatus({
        step: "idle",
        failed: true,
        message: "This file could not be read. Is it an .xlsx file?",
      });
    }
  }

  async function save(sop: Sop) {
    setStatus({ step: "saving" });
    try {
      await store.updateSop(sopKey, (saved) => keepIds(sop, saved));
      setStatus({
        step: "idle",
        message: `Imported ${sop.items.length} tasks to ${title}.`,
      });
    } catch (error) {
      report(error);
      setStatus({ step: "idle" });
    }
  }

  if (status.step === "review") {
    return (
      <Review
        title={title}
        fileName={status.fileName}
        sheets={status.sheets}
        index={status.index}
        current={current}
        onPick={(index) => setStatus({ ...status, index })}
        onCancel={() => setStatus({ step: "idle" })}
        onSave={save}
      />
    );
  }

  const busy = status.step !== "idle";
  return (
    <div className="flex flex-col gap-2">
      <label className={`${secondaryButton} text-brand`}>
        {status.step === "reading"
          ? "Reading file…"
          : status.step === "saving"
            ? "Saving…"
            : "Import from Excel (.xlsx)"}
        <input
          type="file"
          accept=".xlsx"
          disabled={busy}
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            // Lets the same file be picked again after a fix.
            event.target.value = "";
            if (file) read(file);
          }}
        />
      </label>
      {status.step === "idle" && status.message && (
        <p
          role="status"
          className={`text-[13px] ${status.failed ? "text-alert" : "text-soft"}`}
        >
          {status.message}
        </p>
      )}
    </div>
  );
}

function Review({
  title,
  fileName,
  sheets,
  index,
  current,
  onPick,
  onCancel,
  onSave,
}: {
  title: string;
  fileName: string;
  sheets: Sheet[];
  index: number;
  current: Sop | null;
  onPick: (index: number) => void;
  onCancel: () => void;
  onSave: (sop: Sop) => void;
}) {
  const sop = sheetToSop(sheets[index]);
  return (
    <div className="flex flex-col gap-3 rounded-2xl border-2 border-brand bg-white p-4 text-sm">
      <h3 className="font-bold break-words">
        Import {fileName} to {title}?
      </h3>
      {sheets.length > 1 && (
        <Select
          label="Worksheet"
          value={String(index)}
          options={sheets.map((sheet, i) => ({
            id: String(i),
            name: sheet.name,
          }))}
          onChange={(id) => onPick(Number(id))}
        />
      )}
      <ul className="flex flex-col gap-1.5">
        {sop.divisions.map((division) => (
          <li key={division.id} className="flex justify-between gap-3">
            <span>
              {division.name}
              {division.coordinator && " (coordinator)"}
            </span>
            <span className="shrink-0 text-muted">
              {sop.items.filter((i) => i.divisionId === division.id).length}{" "}
              tasks
            </span>
          </li>
        ))}
      </ul>
      <p className="text-muted">
        {sop.slots.length} timelines, {sop.items.length} tasks in total.
      </p>
      {current && (
        <p className="rounded-[10px] bg-alert-tint p-3 text-[13px] text-alert-ink">
          This replaces the current checklist ({current.items.length} tasks),
          including edits made here. Ticks stay on tasks that did not change.
        </p>
      )}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onSave(sop)}
          className="min-h-11 rounded-xl bg-brand px-5 font-semibold text-white"
        >
          {current ? "Replace" : "Import"}
        </button>
        <button type="button" onClick={onCancel} className={secondaryButton}>
          Cancel
        </button>
      </div>
    </div>
  );
}
