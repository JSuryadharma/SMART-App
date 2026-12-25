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
    needsSignIn: false,

    watchCatalog: (onData) => watch("catalog", () => onData(readCatalog())),
    watchSop(key, onData) {
      const path = `sop/${sopId(key)}`;
      return watch(path, () => onData(read<Sop>(path)));
    },
    watchRun(key, week, onData) {
      const path = `run/${runId(key, week)}`;
      return watch(path, () => onData(readRun(path), "local"));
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
      write(path, change(read<Sop>(path)));
    },

    watchAccount(onChange) {
      onChange(null);
      return () => {};
    },
    async signIn() {},
    async signOut() {},
  };
}
