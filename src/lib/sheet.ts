import { newId, tidyCase } from "./names";
import type { Division, Item, Slot, Sop } from "./types";

/**
 * One worksheet as plain text. `spanning` marks a cell merged across the
 * division columns, which means the row applies to everyone.
 */
export type SheetRow = { label: string; cells: string[]; spanning: boolean };
export type Sheet = { name: string; divisions: string[]; rows: SheetRow[] };

const NUMBERED = /^\s*\d+\.\s+/;

/**
 * Splits a cell into its numbered items. Lines without a number belong to the
 * item above them, except a heading such as "Di ruang BC:" that comes right
 * before a list starting again at 1. That one goes with the item below it.
 */
export function splitItems(cell: string): string[] {
  const lines = cell
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const items: string[] = [];
  let heading = "";

  lines.forEach((line, index) => {
    const next = lines[index + 1] ?? "";
    if (NUMBERED.test(line)) {
      const text = line.replace(NUMBERED, "");
      items.push(heading ? `${heading}\n${text}` : text);
      heading = "";
    } else if (line.endsWith(":") && /^1\.\s/.test(next)) {
      heading = line;
    } else if (items.length === 0) {
      items.push(line);
    } else {
      items[items.length - 1] += `\n${line}`;
    }
  });
  return items;
}

/** "Preparation (PAW checksound)" -> label "Preparation", sub "PAW checksound". */
function splitLabel(label: string): { label: string; sub: string } {
  const match = /^(.+?)\s*\(([^()]*)\)$/.exec(label.trim());
  return match
    ? { label: match[1], sub: match[2].trim() }
    : { label: label.trim(), sub: "" };
}

export function sheetToSop(sheet: Sheet): Sop {
  const divisions: Division[] = sheet.divisions.map((name) => ({
    id: newId(),
    name: tidyCase(name.trim()),
    coordinator: /^(sc|service coordinator)$/i.test(name.trim()),
  }));
  const slots: Slot[] = [];
  const items: Item[] = [];
  let group = "Before service";

  for (const row of sheet.rows) {
    const filled = row.cells.filter((cell) => cell.trim());
    if (!row.label.trim()) {
      // A row without a timeline label is a heading, such as "D-DAY".
      if (filled.length > 0) group = tidyCase(filled[0].trim());
      continue;
    }

    const slot: Slot = { id: newId(), group, ...splitLabel(row.label) };
    const add = (division: Division, text: string) =>
      items.push({
        id: newId(),
        divisionId: division.id,
        slotId: slot.id,
        text,
      });

    if (row.spanning && filled.length > 0) {
      const tasks = splitItems(filled[0]).map(tidyCase);
      if (tasks.length === 1) slot.label += ` · ${tasks[0]}`;
      for (const division of divisions) {
        for (const task of tasks) add(division, task);
      }
    } else {
      divisions.forEach((division, column) => {
        for (const task of splitItems(row.cells[column] ?? "")) {
          add(division, task);
        }
      });
    }
    slots.push(slot);
  }
  return { divisions, slots, items };
}

/**
 * Gives an imported SOP the ids of the one it replaces wherever the content is
 * the same, so ticks and the current slot survive an import during the week.
 */
export function keepIds(imported: Sop, previous: Sop | null): Sop {
  if (!previous) return imported;

  function matcher<T extends { id: string }>(
    old: T[],
    keyOf: (entry: T) => string,
  ) {
    const pool = new Map<string, string[]>();
    for (const entry of old) {
      const key = keyOf(entry);
      pool.set(key, [...(pool.get(key) ?? []), entry.id]);
    }
    return (entry: T) => pool.get(keyOf(entry))?.shift() ?? entry.id;
  }

  const divisionId = matcher(previous.divisions, (d) => d.name.toLowerCase());
  const slotId = matcher(previous.slots, (s) => JSON.stringify([s.label, s.sub]));
  const divisionIds = new Map(
    imported.divisions.map((d) => [d.id, divisionId(d)]),
  );
  const slotIds = new Map(imported.slots.map((s) => [s.id, slotId(s)]));
  const items = imported.items.map((item) => ({
    ...item,
    divisionId: divisionIds.get(item.divisionId)!,
    slotId: slotIds.get(item.slotId)!,
  }));
  const itemId = matcher(previous.items, (i) =>
    JSON.stringify([i.divisionId, i.slotId, i.text]),
  );

  return {
    divisions: imported.divisions.map((d) => ({
      ...d,
      id: divisionIds.get(d.id)!,
    })),
    slots: imported.slots.map((s) => ({ ...s, id: slotIds.get(s.id)! })),
    items: items.map((item) => ({ ...item, id: itemId(item) })),
  };
}
