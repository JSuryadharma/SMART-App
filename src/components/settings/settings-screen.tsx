"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { addNamed, editCatalog, moveById, removeById, replaceById } from "@/lib/edit";
import { readSelection } from "@/lib/selection";
import type { Catalog } from "@/lib/types";
import { useAccount, useCatalog, useStore } from "../store-provider";
import {
  BackLink,
  Centered,
  PageBody,
  primaryButton,
  secondaryButton,
  SectionTitle,
} from "../ui";
import { EditableList } from "./editable-list";
import { Select } from "./select";
import { SopEditor } from "./sop-editor";

export function SettingsScreen() {
  const { store } = useStore();
  const account = useAccount();
  const allowed = !store.needsSignIn || account?.isAdmin;

  return (
    <PageBody>
      <div className="flex items-center gap-3">
        <BackLink href="/" label="Back to start" />
        <h1 className="text-[22px] font-bold">Settings</h1>
      </div>
      {account === undefined ? (
        <p className="text-sm text-muted">Loading…</p>
      ) : (
        <>
          {store.needsSignIn && (
            <SignIn email={account?.email} isAdmin={account?.isAdmin} />
          )}
          {!store.needsSignIn && (
            <p className="rounded-xl bg-now-tint p-3.5 text-[13px] text-now-ink">
              Firebase is not set up yet. Changes are kept on this device only.
            </p>
          )}
          {allowed && <Editors />}
        </>
      )}
    </PageBody>
  );
}

function SignIn({ email, isAdmin }: { email?: string; isAdmin?: boolean }) {
  const { store, report } = useStore();
  if (!email) {
    return (
      <section className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4">
        <p className="text-sm">
          Only admins can change regions, positions, timelines and tasks.
        </p>
        <button
          type="button"
          onClick={() => store.signIn().catch(report)}
          className={primaryButton}
        >
          Sign in with Google
        </button>
      </section>
    );
  }
  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4">
      <div className="flex items-center gap-3">
        <p className="min-w-0 flex-1 text-sm break-words">
          Signed in as {email}
        </p>
        <button
          type="button"
          onClick={() => store.signOut().catch(report)}
          className={secondaryButton}
        >
          Sign out
        </button>
      </div>
      {!isAdmin && (
        <p className="rounded-[10px] bg-alert-tint p-3 text-[13px] text-alert-ink">
          This account is not an admin. To add it, open Firestore in the
          Firebase console and create a document in the <b>admins</b> collection
          whose ID is <b>{email}</b>. Then sign in again.
        </p>
      )}
    </section>
  );
}

function Editors() {
  const catalog = useCatalog();
  if (!catalog) return <Centered>Loading…</Centered>;
  return (
    <>
      <ChecklistSection catalog={catalog} />
      <NamedSection
        catalog={catalog}
        part="regions"
        title="Regions"
        noun="region"
      />
      <NamedSection
        catalog={catalog}
        part="services"
        title="Services"
        noun="service"
      />
    </>
  );
}

function ChecklistSection({ catalog }: { catalog: Catalog }) {
  const opened = readSelection(useSearchParams());
  const [regionId, setRegionId] = useState(opened?.regionId);
  const [serviceId, setServiceId] = useState(opened?.serviceId);
  const region =
    catalog.regions.find((r) => r.id === regionId) ?? catalog.regions[0];
  const service =
    catalog.services.find((s) => s.id === serviceId) ?? catalog.services[0];

  return (
    <section className="flex flex-col gap-3">
      <SectionTitle>Checklist</SectionTitle>
      {region && service ? (
        <>
          <div className="grid grid-cols-2 gap-2.5">
            <Select
              label="Region"
              value={region.id}
              options={catalog.regions}
              onChange={setRegionId}
            />
            <Select
              label="Service"
              value={service.id}
              options={catalog.services}
              onChange={setServiceId}
            />
          </div>
          <SopEditor
            key={`${region.id} ${service.id}`}
            sopKey={{ regionId: region.id, serviceId: service.id }}
            title={`${region.name} · ${service.name}`}
          />
        </>
      ) : (
        <p className="text-sm text-muted">
          Add at least one region and one service below.
        </p>
      )}
    </section>
  );
}

function NamedSection({
  catalog,
  part,
  title,
  noun,
}: {
  catalog: Catalog;
  part: keyof Catalog;
  title: string;
  noun: string;
}) {
  const { store, report } = useStore();
  const change = (edit: Parameters<typeof editCatalog>[1]) => {
    store.updateCatalog(editCatalog(part, edit)).catch(report);
  };
  return (
    <section className="flex flex-col gap-3">
      <SectionTitle>{title}</SectionTitle>
      <EditableList
        entries={catalog[part]}
        fields={[{ key: "name", label: "Name" }]}
        noun={noun}
        deleteNote={`This ${noun} disappears from the start screen. Its checklists are kept and come back if you add the same name again.`}
        onAdd={({ name }) => change((list) => addNamed(list, name))}
        onSave={(id, values) => change((list) => replaceById(list, id, values))}
        onMove={(id, step) => change((list) => moveById(list, id, step))}
        onDelete={(id) => change((list) => removeById(list, id))}
      />
    </section>
  );
}
