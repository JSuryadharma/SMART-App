import { initializeApp, type FirebaseOptions } from "firebase/app";
import {
  connectFirestoreEmulator,
  collection,
  deleteField,
  doc,
  documentId,
  getDocs,
  initializeFirestore,
  onSnapshot,
  persistentLocalCache,
  persistentMultipleTabManager,
  query,
  runTransaction,
  setDoc,
  where,
} from "firebase/firestore";
import {
  DEFAULT_CATALOG,
  EMPTY_RUN,
  runId,
  sopId,
  type Store,
} from "./store";
import type { Catalog, Run, Sop } from "./types";
import { weeksAgo } from "./week";

export function createFirestoreStore(
  config: FirebaseOptions,
  emulators: boolean,
): Store {
  const app = initializeApp(config);
  // The cache keeps the checklist usable, and queues ticks, when signal drops.
  const db = initializeFirestore(app, {
    localCache: persistentLocalCache({
      tabManager: persistentMultipleTabManager(),
    }),
  });
  if (emulators) connectFirestoreEmulator(db, "127.0.0.1", 8080);

  const catalogRef = doc(db, "catalog", "main");
  const sopRef = (id: string) => doc(db, "sops", id);
  const runRef = (id: string) => doc(db, "runs", id);

  return {
    localOnly: false,

    watchCatalog: (onData, onError) =>
      onSnapshot(
        catalogRef,
        (snapshot) =>
          onData((snapshot.data() as Catalog | undefined) ?? DEFAULT_CATALOG),
        onError,
      ),
    watchSop: (key, onData, onError) =>
      onSnapshot(
        sopRef(sopId(key)),
        { includeMetadataChanges: true },
        (snapshot) => {
          // Offline, a document that was never cached looks missing. Wait for
          // the server before saying the SOP has not been imported.
          if (!snapshot.exists() && snapshot.metadata.fromCache) return;
          onData((snapshot.data() as Sop | undefined) ?? null);
        },
        onError,
      ),
    watchRun: (key, week, onData, onError) =>
      onSnapshot(
        runRef(runId(key, week)),
        { includeMetadataChanges: true },
        (snapshot) =>
          onData(
            { ...EMPTY_RUN, ...(snapshot.data() as Partial<Run> | undefined) },
            snapshot.metadata.fromCache ? "offline" : "live",
          ),
        onError,
      ),

    async loadHistory(key, since, until) {
      // Document ids end in the week, so a range of ids is a range of weeks.
      async function weeks<T>(name: "runs" | "versions") {
        const found = await getDocs(
          query(
            collection(db, name),
            where(documentId(), ">=", runId(key, since)),
            where(documentId(), "<", runId(key, until)),
          ),
        );
        return Object.fromEntries(
          found.docs.map((entry) => [
            entry.id.slice(runId(key, "").length),
            entry.data() as T,
          ]),
        );
      }
      const [runs, versions] = await Promise.all([
        weeks<Partial<Run>>("runs"),
        weeks<Sop>("versions"),
      ]);
      return {
        runs: Object.fromEntries(
          Object.entries(runs).map(([week, run]) => [
            week,
            { ...EMPTY_RUN, ...run },
          ]),
        ),
        versions,
      };
    },

    // Merged field by field, so phones ticking at the same time never collide.
    setDone: (key, week, itemId, done) =>
      setDoc(
        runRef(runId(key, week)),
        { done: { [itemId]: done ? true : deleteField() } },
        { merge: true },
      ),
    setSlot: (key, week, slotId) =>
      setDoc(runRef(runId(key, week)), { slotId }, { merge: true }),

    updateCatalog: (change) =>
      runTransaction(db, async (transaction) => {
        const saved = (await transaction.get(catalogRef)).data();
        transaction.set(
          catalogRef,
          change((saved as Catalog | undefined) ?? DEFAULT_CATALOG),
        );
      }),
    updateSop: (key, change) =>
      runTransaction(db, async (transaction) => {
        const ref = sopRef(sopId(key));
        const versionRef = doc(db, "versions", runId(key, weeksAgo(1)));
        const saved = (await transaction.get(ref)).data();
        const version = await transaction.get(versionRef);
        if (saved && !version.exists()) transaction.set(versionRef, saved);
        transaction.set(ref, change((saved as Sop | undefined) ?? null));
      }),
  };
}
