import { initializeApp, type FirebaseOptions } from "firebase/app";
import {
  connectAuthEmulator,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Auth,
} from "firebase/auth";
import {
  connectFirestoreEmulator,
  deleteField,
  doc,
  getDoc,
  initializeFirestore,
  onSnapshot,
  persistentLocalCache,
  persistentMultipleTabManager,
  runTransaction,
  setDoc,
} from "firebase/firestore";
import {
  DEFAULT_CATALOG,
  EMPTY_RUN,
  runId,
  sopId,
  type Store,
} from "./store";
import type { Catalog, Run, Sop } from "./types";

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

  // Opened on first use: only Settings signs in, so the checklist does not have
  // to load Google's sign-in scripts.
  let openedAuth: Auth | null = null;
  function openAuth(): Auth {
    if (!openedAuth) {
      openedAuth = getAuth(app);
      if (emulators) {
        connectAuthEmulator(openedAuth, "http://127.0.0.1:9099", {
          disableWarnings: true,
        });
      }
    }
    return openedAuth;
  }

  const catalogRef = doc(db, "catalog", "main");
  const sopRef = (id: string) => doc(db, "sops", id);
  const runRef = (id: string) => doc(db, "runs", id);

  return {
    needsSignIn: true,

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
        const saved = (await transaction.get(ref)).data();
        transaction.set(ref, change((saved as Sop | undefined) ?? null));
      }),

    watchAccount: (onChange) => {
      const auth = openAuth();
      return onAuthStateChanged(auth, async (user) => {
        const email = user?.email;
        if (!email) return onChange(null);
        const isAdmin = await getDoc(doc(db, "admins", email)).then(
          (snapshot) => snapshot.exists(),
          () => false,
        );
        // Ignore the answer if the account changed while it was loading.
        if (auth.currentUser?.uid === user.uid) onChange({ email, isAdmin });
      });
    },
    async signIn() {
      await signInWithPopup(openAuth(), new GoogleAuthProvider());
    },
    signOut: () => signOut(openAuth()),
  };
}
