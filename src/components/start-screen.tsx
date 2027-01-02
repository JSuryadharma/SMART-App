"use client";

import Link from "next/link";
import { useState } from "react";
import { serviceIcon } from "@/lib/icons";
import { lastSelection, pageUrl, rememberSelection } from "@/lib/selection";
import type { Named, SopKey } from "@/lib/types";
import { useCatalog, useSop } from "./store-provider";
import { ThemeToggle } from "./theme-toggle";
import { Centered, Icon, type IconName, PageBody, primaryButton, SectionTitle } from "./ui";

export function StartScreen() {
  const catalog = useCatalog();
  const [picked, setPicked] = useState<Partial<SopKey>>(
    () => lastSelection() ?? {},
  );
  if (!catalog) return <Centered>Loading…</Centered>;

  const region =
    catalog.regions.find((r) => r.id === picked.regionId) ?? catalog.regions[0];
  const service =
    catalog.services.find((s) => s.id === picked.serviceId) ??
    catalog.services[0];
  if (!region || !service) {
    return (
      <Centered>
        <p>Add a region and a service first.</p>
        <Link href="/settings" className={primaryButton}>
          Open settings
        </Link>
      </Centered>
    );
  }
  const key = { regionId: region.id, serviceId: service.id };

  return (
    <PageBody>
      <header className="flex items-center justify-between">
        <h1 className="text-[26px] font-bold text-brand-ink">SMART</h1>
        <div className="flex gap-2">
          <ThemeToggle />
          <Link
            href={pageUrl("/settings", key)}
            aria-label="Settings"
            className="flex size-11 items-center justify-center rounded-xl border border-line bg-card text-soft"
          >
            <Icon name="settings" />
          </Link>
        </div>
      </header>

      <section className="flex flex-col gap-2.5">
        <SectionTitle icon="region">Region</SectionTitle>
        <div className="grid grid-cols-2 gap-2.5">
          {catalog.regions.map((option) => (
            <OptionCard
              key={option.id}
              option={option}
              sopKey={{ ...key, regionId: option.id }}
              selected={option.id === region.id}
              onPick={() => setPicked({ ...key, regionId: option.id })}
              icon="region"
            />
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-2.5">
        <SectionTitle icon="calendar">Service</SectionTitle>
        <div className="flex flex-col gap-2">
          {catalog.services.map((option) => (
            <OptionCard
              key={option.id}
              option={option}
              sopKey={{ ...key, serviceId: option.id }}
              selected={option.id === service.id}
              onPick={() => setPicked({ ...key, serviceId: option.id })}
              icon={serviceIcon(option.name)}
            />
          ))}
        </div>
      </section>

      <div className="mt-auto flex flex-col">
        <ContinueButton sopKey={key} />
      </div>
    </PageBody>
  );
}

function OptionCard({
  option,
  sopKey,
  selected,
  onPick,
  icon,
}: {
  option: Named;
  sopKey: SopKey;
  selected: boolean;
  onPick: () => void;
  icon: IconName;
}) {
  const sop = useSop(sopKey);
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onPick}
      className={`flex min-h-14 items-center gap-3 rounded-2xl px-4 py-2 text-left ${
        selected
          ? "border-2 border-brand bg-brand-tint"
          : "border border-line bg-card"
      } ${sop === null ? "text-muted" : ""}`}
    >
      <Icon name={icon} className={selected ? "text-brand-ink" : "text-muted"} />
      <span className="min-w-0 flex-1 font-semibold">{option.name}</span>
      {sop === null && <span className="text-xs">No SOP</span>}
    </button>
  );
}

function ContinueButton({ sopKey }: { sopKey: SopKey }) {
  const sop = useSop(sopKey);
  if (!sop) {
    return (
      <button type="button" disabled className={primaryButton}>
        {sop === null ? "No SOP" : "Loading…"}
      </button>
    );
  }
  return (
    <Link
      href={pageUrl("/view", sopKey)}
      onClick={() => rememberSelection(sopKey)}
      className={primaryButton}
    >
      Continue
    </Link>
  );
}
