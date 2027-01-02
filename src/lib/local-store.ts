import { sampleSop } from "./sample-sop";
import {
  DEFAULT_CATALOG,
  EMPTY_RUN,
  runId,
  sopId,
  type Store,
  type Unsubscribe,
} from "./store";
import type { Catalog, Run, Sop } from "./types";
import { weeksAgo } from "./week";

const PREFIX = "smart:";

/** Keeps everything in this browser. Tabs on the same device stay in sync. */
export function createLocalStore(): Store {
  const listeners = new Map<string, Set<() => void>>();

  function read<T>(key: string): T | null {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? null : (JSON.parse(raw) as T);
  }

  function write(key: string, value: unknown) {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    listeners.get(key)?.forEach((notify) => notify());
  }

  function watch(key: string, notify: () => void): Unsubscribe {
    const group = listeners.get(key) ?? new Set();
    listeners.set(key, group);
    group.add(notify);
    notify();
    return () => group.delete(notify);
  }

  window.addEventListener("storage", (event) => {
    if (event.key?.startsWith(PREFIX)) {
      listeners
        .get(event.key.slice(PREFIX.length))
        ?.forEach((notify) => notify());
    }
  });

  const sampleKey = `sop/${sopId({ regionId: "barat", serviceId: "ibadah-biasa" })}`;
  if (read(sampleKey) === null) write(sampleKey, sampleSop());

  const readCatalog = () => read<Catalog>("catalog") ?? DEFAULT_CATALOG;
  const readRun = (key: string) => read<Run>(key) ?? EMPTY_RUN;

  return {
    localOnly: true,

    watchCatalog: (onData) => watch("catalog", () => onData(readCatalog())),
    watchSop(key, onData) {
      const path = `sop/${sopId(key)}`;
      return watch(path, () => onData(read<Sop>(path)));
    },
    watchRun(key, week, onData) {
      const path = `run/${runId(key, week)}`;
      return watch(path, () => onData(readRun(path), "local"));
    },

    async loadHistory(key, since, until) {
      // Every stored entry of this kind and SOP, by week.
      function weeks<T>(kind: "run" | "version"): Record<string, T> {
        const start = `${PREFIX}${kind}/${runId(key, "")}`;
        return Object.fromEntries(
          Object.keys(localStorage)
            .filter((name) => name.startsWith(start))
            .map((name) => name.slice(start.length))
            .filter((week) => week >= since && week < until)
            .map((week) => [week, read<T>(`${kind}/${runId(key, week)}`)!]),
        );
      }
      return { runs: weeks<Run>("run"), versions: weeks<Sop>("version") };
    },

    async setDone(key, week, itemId, isDone) {
      const path = `run/${runId(key, week)}`;
      const run = readRun(path);
      const done = { ...run.done };
      if (isDone) done[itemId] = true;
      else delete done[itemId];
      write(path, { ...run, done });
    },
    async setSlot(key, week, slotId) {
      const path = `run/${runId(key, week)}`;
      write(path, { ...readRun(path), slotId });
    },

    async updateCatalog(change) {
      write("catalog", change(readCatalog()));
    },
    async updateSop(key, change) {
      const path = `sop/${sopId(key)}`;
      const saved = read<Sop>(path);
      const version = `version/${runId(key, weeksAgo(1))}`;
      if (saved && read(version) === null) write(version, saved);
      write(path, change(saved));
    },
  };
}
