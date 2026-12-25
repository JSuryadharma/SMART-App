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
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";

const ADMIN = "admin@example.com";
const RUN = "runs/barat__ibadah-biasa__2026-W52";
const SOP = "sops/barat__ibadah-biasa";

let env: RulesTestEnvironment;

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-smart",
    firestore: { rules: readFileSync("firestore.rules", "utf8") },
  });
});
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, "admins", ADMIN), {});
    await setDoc(doc(db, SOP), { divisions: [], slots: [], items: [] });
  });
});
afterAll(() => env.cleanup());

const visitor = () => env.unauthenticatedContext().firestore();
const user = (email: string, verified = true) =>
  env
    .authenticatedContext(email, { email, email_verified: verified })
    .firestore();

describe("volunteers without an account", () => {
  it("can read the checklist, tick, untick and set the timeline", async () => {
    const db = visitor();
    await assertSucceeds(getDoc(doc(db, SOP)));
    await assertSucceeds(getDoc(doc(db, RUN)));
    const write = (data: object) => setDoc(doc(db, RUN), data, { merge: true });
    await assertSucceeds(write({ done: { a: true } }));
    await assertSucceeds(write({ slotId: "s1" }));
    await assertSucceeds(write({ done: { a: deleteField() } }));
  });

  it("cannot change the SOP, the catalog or the admins", async () => {
    const db = visitor();
    await assertFails(setDoc(doc(db, SOP), {}));
    await assertFails(deleteDoc(doc(db, SOP)));
    await assertFails(setDoc(doc(db, "catalog/main"), {}));
    await assertFails(setDoc(doc(db, "admins/me@example.com"), {}));
  });

  it("cannot write runs of another shape, or for an unknown SOP", async () => {
    const db = visitor();
    await assertFails(setDoc(doc(db, RUN), { note: "hi" }));
    await assertFails(setDoc(doc(db, RUN), { done: "all" }));
    await assertFails(setDoc(doc(db, RUN), { slotId: 3 }));
    await assertFails(setDoc(doc(db, "runs/utara__x__2026-W52"), { done: {} }));
    await assertFails(setDoc(doc(db, "runs/anything"), { done: {} }));
  });

  it("cannot delete a run or list the admins", async () => {
    const db = visitor();
    await assertSucceeds(setDoc(doc(db, RUN), { done: {} }));
    await assertFails(deleteDoc(doc(db, RUN)));
    await assertFails(getDoc(doc(db, "admins", ADMIN)));
    await assertFails(getDocs(collection(db, "admins")));
  });
});

describe("signed-in accounts", () => {
  it("lets an admin edit the SOP and the catalog, but not the admins", async () => {
    const db = user(ADMIN);
    await assertSucceeds(getDoc(doc(db, "admins", ADMIN)));
    await assertSucceeds(setDoc(doc(db, SOP), { items: [] }));
    await assertSucceeds(setDoc(doc(db, "catalog/main"), { regions: [] }));
    await assertFails(setDoc(doc(db, "admins/friend@example.com"), {}));
  });

  it("refuses other accounts and an unverified admin address", async () => {
    await assertFails(setDoc(doc(user("other@example.com"), SOP), {}));
    await assertFails(getDoc(doc(user("other@example.com"), "admins", ADMIN)));
    await assertFails(setDoc(doc(user(ADMIN, false), SOP), {}));
  });
});
