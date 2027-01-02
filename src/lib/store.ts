import type { History } from "./history";
import type { Catalog, Run, Sop, SopKey } from "./types";

export type Unsubscribe = () => void;

/** How fresh the data on screen is. "local" means this device only. */
export type Connection = "local" | "live" | "offline";

/**
 * Everything the screens need from storage. There are two versions: Firestore,
 * and one that keeps the data in this browser until Firebase is configured.
 */
export interface Store {
  /** True when data stays in this browser because Firebase is not set up. */
  readonly localOnly: boolean;

  watchCatalog(
    onData: (catalog: Catalog) => void,
    onError: (error: Error) => void,
  ): Unsubscribe;
  /** Calls back with null when the SOP has not been imported yet. */
  watchSop(
    key: SopKey,
    onData: (sop: Sop | null) => void,
    onError: (error: Error) => void,
  ): Unsubscribe;
  watchRun(
    key: SopKey,
    week: string,
    onData: (run: Run, connection: Connection) => void,
    onError: (error: Error) => void,
  ): Unsubscribe;

  /** Ticks and SOP versions of the weeks from `since` up to, not including, `until`. */
  loadHistory(key: SopKey, since: string, until: string): Promise<History>;

  setDone(
    key: SopKey,
    week: string,
    itemId: string,
    done: boolean,
  ): Promise<void>;
  setSlot(key: SopKey, week: string, slotId: string): Promise<void>;

  /** Applies `change` to the latest saved version, so edits never overwrite each other. */
  updateCatalog(change: (catalog: Catalog) => Catalog): Promise<void>;
  /** As updateCatalog, and keeps the version that past weeks were run with. */
  updateSop(key: SopKey, change: (sop: Sop | null) => Sop): Promise<void>;
}

export const EMPTY_RUN: Run = { slotId: null, done: {} };

export const DEFAULT_CATALOG: Catalog = {
  regions: [
    { id: "barat", name: "Barat" },
    { id: "utara", name: "Utara" },
  ],
  services: [
    { id: "ibadah-biasa", name: "Ibadah Biasa" },
    { id: "perjamuan-kudus", name: "Perjamuan Kudus" },
    { id: "perpuluhan", name: "Perpuluhan" },
    { id: "birthday-prayer", name: "Birthday Prayer" },
  ],
};

/** Ids are slugs without underscores, so "__" always separates the two parts. */
export function sopId({ regionId, serviceId }: SopKey): string {
  return `${regionId}__${serviceId}`;
}

/** Names the ticks of a week, and the SOP version saved for it. */
export function runId(key: SopKey, week: string): string {
  return `${sopId(key)}__${week}`;
}
