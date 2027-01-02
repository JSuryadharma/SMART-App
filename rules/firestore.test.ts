import { readFileSync } from "node:fs";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  setDoc,
} from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";

const RUN = "runs/barat__ibadah-biasa__2026-W52";
const SOP = "sops/barat__ibadah-biasa";
const EMPTY_SOP = { divisions: [], slots: [], items: [] };

let env: RulesTestEnvironment;

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-smart",
    firestore: { rules: readFileSync("firestore.rules", "utf8") },
  });
});
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled((context) =>
    setDoc(doc(context.firestore(), SOP), EMPTY_SOP),
  );
});
afterAll(() => env.cleanup());

const visitor = () => env.unauthenticatedContext().firestore();

it("lets anyone read, tick, untick and set the timeline", async () => {
  const db = visitor();
  await assertSucceeds(getDoc(doc(db, SOP)));
  await assertSucceeds(getDoc(doc(db, RUN)));
  const write = (data: object) => setDoc(doc(db, RUN), data, { merge: true });
  await assertSucceeds(write({ done: { a: true } }));
  await assertSucceeds(write({ slotId: "s1" }));
  await assertSucceeds(write({ done: { a: deleteField() } }));
  const saved = await getDoc(doc(db, RUN));
  expect(saved.data()).toEqual({ slotId: "s1", done: {} });
});

it("lets anyone edit the SOP and the catalog", async () => {
  const db = visitor();
  await assertSucceeds(setDoc(doc(db, SOP), EMPTY_SOP));
  await assertSucceeds(setDoc(doc(db, "sops/utara__ibadah-biasa"), EMPTY_SOP));
  await assertSucceeds(
    setDoc(doc(db, "catalog/main"), { regions: [], services: [] }),
  );
});

it("refuses data of another shape", async () => {
  const db = visitor();
  await assertFails(setDoc(doc(db, SOP), { ...EMPTY_SOP, note: "hi" }));
  await assertFails(setDoc(doc(db, SOP), { items: [] }));
  await assertFails(setDoc(doc(db, "sops/anything"), EMPTY_SOP));
  await assertFails(setDoc(doc(db, "catalog/main"), { regions: "x" }));
  await assertFails(setDoc(doc(db, RUN), { note: "hi" }));
  await assertFails(setDoc(doc(db, RUN), { done: "all" }));
  await assertFails(setDoc(doc(db, RUN), { slotId: 3 }));
});

it("refuses runs of an unknown SOP and other collections", async () => {
  const db = visitor();
  await assertFails(setDoc(doc(db, "runs/utara__x__2026-W52"), { done: {} }));
  await assertFails(setDoc(doc(db, "runs/anything"), { done: {} }));
  await assertFails(setDoc(doc(db, "other/doc"), {}));
});

it("refuses deleting and listing", async () => {
  const db = visitor();
  await assertSucceeds(setDoc(doc(db, RUN), { done: {} }));
  await assertFails(deleteDoc(doc(db, RUN)));
  await assertFails(deleteDoc(doc(db, SOP)));
  await assertFails(getDocs(collection(db, "sops")));
});

it("keeps the SOP version of a past week unchanged once saved", async () => {
  const db = visitor();
  const version = doc(db, "versions/barat__ibadah-biasa__2026-W51");
  await assertSucceeds(setDoc(version, EMPTY_SOP));
  await assertSucceeds(getDocs(collection(db, "versions")));
  await assertSucceeds(getDocs(collection(db, "runs")));
  await assertFails(setDoc(version, { ...EMPTY_SOP, items: [1] }));
  await assertFails(deleteDoc(version));
  await assertFails(setDoc(doc(db, "versions/utara__x__2026-W51"), EMPTY_SOP));
  await assertFails(
    setDoc(doc(db, "versions/barat__ibadah-biasa__2026-W50"), { items: [] }),
  );
});
