"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { addNamed, editCatalog, moveById, removeById, replaceById } from "@/lib/edit";
import { readSelection } from "@/lib/selection";
import type { Catalog } from "@/lib/types";
import { useCatalog, useStore } from "../store-provider";
import {
  BackLink,
  Centered,
  type IconName,
  PageBody,
  SectionTitle,
} from "../ui";
import { EditableList } from "./editable-list";
import { Select } from "./select";
import { SopEditor } from "./sop-editor";

export function SettingsScreen() {
  const { store } = useStore();
  return (
    <PageBody>
      <div className="flex items-center gap-3">
        <BackLink href="/" label="Back to start" />
        <h1 className="text-[22px] font-bold">Settings</h1>
      </div>
      {store.localOnly && (
        <p className="rounded-xl bg-now-tint p-3.5 text-[13px] text-now-ink">
          Saved on this device only.
        </p>
      )}
      <Editors />
    </PageBody>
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
        icon="region"
        title="Regions"
        noun="region"
      />
      <NamedSection
        catalog={catalog}
        part="services"
        icon="calendar"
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
      <SectionTitle icon="tasks">Checklist</SectionTitle>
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
  icon,
  title,
  noun,
}: {
  catalog: Catalog;
  part: keyof Catalog;
  icon: IconName;
  title: string;
  noun: string;
}) {
  const { store, report } = useStore();
  const change = (edit: Parameters<typeof editCatalog>[1]) => {
    store.updateCatalog(editCatalog(part, edit)).catch(report);
  };
  return (
    <section className="flex flex-col gap-3">
      <SectionTitle icon={icon}>{title}</SectionTitle>
      <EditableList
        entries={catalog[part]}
        fields={[{ key: "name", label: "Name" }]}
        noun={noun}
        deleteNote={`Hides this ${noun}. Add the same name to bring it back.`}
        onAdd={({ name }) => change((list) => addNamed(list, name))}
        onSave={(id, values) => change((list) => replaceById(list, id, values))}
        onMove={(id, step) => change((list) => moveById(list, id, step))}
        onDelete={(id) => change((list) => removeById(list, id))}
      />
    </section>
  );
}
