"use client";

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { firebaseConfig, useEmulators } from "@/lib/firebase-config";
import { HISTORY_WEEKS, type History } from "@/lib/history";
import { createLocalStore } from "@/lib/local-store";
import {
  sopId,
  type Connection,
  type Store,
  type Unsubscribe,
} from "@/lib/store";
import type { Catalog, Run, Sop, SopKey } from "@/lib/types";
import { weekId, weeksAgo } from "@/lib/week";
import { Centered } from "./ui";

type Context = { store: Store; report: (error: unknown) => void };

const StoreContext = createContext<Context | null>(null);

async function openStore(): Promise<Store> {
  if (!firebaseConfig) return createLocalStore();
  const { createFirestoreStore } = await import("@/lib/firestore-store");
  return createFirestoreStore(firebaseConfig, useEmulators);
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<Store | null>(null);
  const [error, setError] = useState<string | null>(null);

  const report = useCallback((cause: unknown) => {
    console.error(cause);
    setError(cause instanceof Error ? cause.message : String(cause));
  }, []);

  useEffect(() => {
    openStore().then(setStore, report);
  }, [report]);

  const context = useMemo(() => store && { store, report }, [store, report]);

  return (
    <>
      {context ? (
        <StoreContext value={context}>{children}</StoreContext>
      ) : (
        <Centered>Loading…</Centered>
      )}
      {error && (
        <div
          role="alert"
          className="fixed inset-x-3 bottom-[calc(12px+env(safe-area-inset-bottom))] z-50 mx-auto flex max-w-lg items-center gap-3 rounded-xl bg-ink py-1 pr-1 pl-4 text-sm text-white"
        >
          <span className="min-w-0 flex-1 py-2 break-words">
            Something went wrong: {error}
          </span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="min-h-11 rounded-lg px-3 font-semibold"
          >
            Close
          </button>
        </div>
      )}
    </>
  );
}

export function useStore(): Context {
  const context = use(StoreContext);
  if (!context) throw new Error("useStore needs a StoreProvider");
  return context;
}

/**
 * Latest value of a subscription, or undefined while it loads. `key` names what
 * is being watched, so a value is never shown under a different selection.
 */
function useWatched<T>(
  key: string,
  subscribe: (onData: (value: T) => void) => Unsubscribe,
): T | undefined {
  const [latest, setLatest] = useState<{ key: string; value: T } | null>(null);
  useEffect(
    () => subscribe((value) => setLatest({ key, value })),
    [key, subscribe],
  );
  return latest?.key === key ? latest.value : undefined;
}

export function useCatalog(): Catalog | undefined {
  const { store, report } = useStore();
  return useWatched(
    "catalog",
    useCallback(
      (onData: (catalog: Catalog) => void) => store.watchCatalog(onData, report),
      [store, report],
    ),
  );
}

export function useSop({ regionId, serviceId }: SopKey): Sop | null | undefined {
  const { store, report } = useStore();
  return useWatched(
    sopId({ regionId, serviceId }),
    useCallback(
      (onData: (sop: Sop | null) => void) =>
        store.watchSop({ regionId, serviceId }, onData, report),
      [store, report, regionId, serviceId],
    ),
  );
}

export function useRun(
  { regionId, serviceId }: SopKey,
  week: string,
): { run: Run; connection: Connection } | undefined {
  const { store, report } = useStore();
  return useWatched(
    `${sopId({ regionId, serviceId })} ${week}`,
    useCallback(
      (onData: (value: { run: Run; connection: Connection }) => void) =>
        store.watchRun(
          { regionId, serviceId },
          week,
          (run, connection) => onData({ run, connection }),
          report,
        ),
      [store, report, regionId, serviceId, week],
    ),
  );
}

/** The weeks before this one, or undefined while they load. */
export function useHistory(
  { regionId, serviceId }: SopKey,
  week: string,
): History | undefined {
  const { store, report } = useStore();
  return useWatched(
    `history ${sopId({ regionId, serviceId })} ${week}`,
    useCallback(
      (onData: (history: History) => void) => {
        let active = true;
        store
          .loadHistory({ regionId, serviceId }, weeksAgo(HISTORY_WEEKS), week)
          .then((history) => active && onData(history), report);
        return () => {
          active = false;
        };
      },
      [store, report, regionId, serviceId, week],
    ),
  );
}

/** The current week. Rolls over by itself if the app is left open. */
export function useWeek(): string {
  const [week, setWeek] = useState(() => weekId());
  useEffect(() => {
    const update = () => setWeek(weekId());
    const timer = setInterval(update, 60_000);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return week;
}
