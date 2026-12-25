import { newId, uniqueSlug } from "./names";
import type { Catalog, Named, Sop } from "./types";

type HasId = { id: string };

export function replaceById<T extends HasId>(
  list: T[],
  id: string,
  changes: Partial<T>,
): T[] {
  return list.map((entry) =>
    entry.id === id ? { ...entry, ...changes } : entry,
  );
}

/**
 * Swaps an entry with its neighbour, one step up (-1) or down (1). `isPeer`
 * narrows what counts as a neighbour, for a list shown filtered.
 */
export function moveById<T extends HasId>(
  list: T[],
  id: string,
  step: -1 | 1,
  isPeer: (entry: T) => boolean = () => true,
): T[] {
  const from = list.findIndex((entry) => entry.id === id);
  if (from === -1) return list;
  let to = from + step;
  while (list[to] && !isPeer(list[to])) to += step;
  if (!list[to]) return list;
  const moved = [...list];
  [moved[from], moved[to]] = [moved[to], moved[from]];
  return moved;
}

export function removeById<T extends HasId>(list: T[], id: string): T[] {
  return list.filter((entry) => entry.id !== id);
}

/** Regions and services use a readable id, because it names their documents. */
export function addNamed(list: Named[], name: string): Named[] {
  const id = uniqueSlug(
    name,
    list.map((entry) => entry.id),
  );
  return [...list, { id, name }];
}

export function editCatalog(
  part: keyof Catalog,
  change: (list: Named[]) => Named[],
) {
  return (catalog: Catalog): Catalog => ({
    ...catalog,
    [part]: change(catalog[part]),
  });
}

export const EMPTY_SOP: Sop = { divisions: [], slots: [], items: [] };

export function removeDivision(sop: Sop, id: string): Sop {
  return {
    ...sop,
    divisions: removeById(sop.divisions, id),
    items: sop.items.filter((item) => item.divisionId !== id),
  };
}

export function removeSlot(sop: Sop, id: string): Sop {
  return {
    ...sop,
    slots: removeById(sop.slots, id),
    items: sop.items.filter((item) => item.slotId !== id),
  };
}

export function addItem(
  sop: Sop,
  divisionId: string,
  slotId: string,
  text: string,
): Sop {
  return {
    ...sop,
    items: [...sop.items, { id: newId(), divisionId, slotId, text }],
  };
}
