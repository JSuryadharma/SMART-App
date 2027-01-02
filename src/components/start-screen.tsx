"use client";

import Link from "next/link";
import { useState } from "react";
import { lastSelection, pageUrl, rememberSelection } from "@/lib/selection";
import type { Named, SopKey } from "@/lib/types";
import { useCatalog, useSop } from "./store-provider";
import { Centered, PageBody, primaryButton, SectionTitle } from "./ui";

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
      <header className="flex flex-col gap-1.5">
        <p className="text-[13px] font-semibold tracking-widest text-brand">
          SMART
        </p>
        <h1 className="text-[26px] leading-tight font-bold">
          Service Ministry checklist
        </h1>
        <p className="text-sm text-muted">
          Pick your region and service to load the right SOP.
        </p>
      </header>

      <section className="flex flex-col gap-2.5">
        <SectionTitle>1 · Region</SectionTitle>
        <div className="grid grid-cols-2 gap-2.5">
          {catalog.regions.map((option) => (
            <OptionCard
              key={option.id}
              option={option}
              sopKey={{ ...key, regionId: option.id }}
              selected={option.id === region.id}
              onPick={() => setPicked({ ...key, regionId: option.id })}
              showPositions
              className="min-h-22 flex-col items-start justify-start rounded-2xl p-4"
            />
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-2.5">
        <SectionTitle>2 · Service</SectionTitle>
        <div className="flex flex-col gap-2">
          {catalog.services.map((option) => (
            <OptionCard
              key={option.id}
              option={option}
              sopKey={{ ...key, serviceId: option.id }}
              selected={option.id === service.id}
              onPick={() => setPicked({ ...key, serviceId: option.id })}
              className="min-h-13 items-center justify-between rounded-xl px-4 py-2"
            />
          ))}
        </div>
      </section>

      <div className="mt-auto flex flex-col gap-3">
        <ContinueButton sopKey={key} />
        <p className="text-center text-xs text-muted">
          A new week starts every Tuesday ·{" "}
          <Link
            href={pageUrl("/settings", key)}
            className="inline-block py-3 font-semibold text-brand"
          >
            Settings
          </Link>
        </p>
      </div>
    </PageBody>
  );
}

function OptionCard({
  option,
  sopKey,
  selected,
  onPick,
  showPositions = false,
  className,
}: {
  option: Named;
  sopKey: SopKey;
  selected: boolean;
  onPick: () => void;
  showPositions?: boolean;
  className: string;
}) {
  const sop = useSop(sopKey);
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onPick}
      className={`flex gap-1 text-left ${className} ${
        selected
          ? "border-2 border-brand bg-brand-tint"
          : "border border-line bg-white"
      }`}
    >
      <span className="font-semibold">{option.name}</span>
      <span className="text-[13px] text-muted">
        {sop === null && "No SOP yet"}
        {sop && showPositions && `${sop.divisions.length} positions`}
      </span>
    </button>
  );
}

function ContinueButton({ sopKey }: { sopKey: SopKey }) {
  const sop = useSop(sopKey);
  if (!sop) {
    return (
      <button type="button" disabled className={primaryButton}>
        {sop === null ? "This SOP is not imported yet" : "Loading…"}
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
