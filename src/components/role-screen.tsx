"use client";

import Link from "next/link";
import { badges } from "@/lib/names";
import { pageUrl } from "@/lib/selection";
import { useCatalog } from "./store-provider";
import { BackLink, Icon, PageBody, secondaryButton } from "./ui";
import { WithSop } from "./with-sop";

export function RoleScreen() {
  const catalog = useCatalog();
  return (
    <WithSop>
      {(selection, sop) => {
        const region = catalog?.regions.find(
          (r) => r.id === selection.regionId,
        );
        const service = catalog?.services.find(
          (s) => s.id === selection.serviceId,
        );
        const badge = badges(sop.divisions);
        return (
          <PageBody>
            <div className="flex items-center justify-between">
              <BackLink href="/" label="Back to region" />
              <p className="text-[13px] text-muted">
                {[region?.name, service?.name].filter(Boolean).join(" · ")}
              </p>
            </div>
            <header className="flex flex-col gap-1.5">
              <h1 className="text-[26px] font-bold">View as</h1>
              <p className="text-sm text-muted">
                Choose your position for this service.
              </p>
            </header>
            <ul className="flex flex-col gap-2.5">
              {sop.divisions.map((division) => {
                const tasks = sop.items.filter(
                  (item) => item.divisionId === division.id,
                ).length;
                return (
                  <li key={division.id}>
                    <Link
                      href={pageUrl(
                        division.coordinator ? "/dashboard" : "/checklist",
                        { ...selection, as: division.id, show: undefined },
                      )}
                      className={`flex min-h-16 items-center gap-3.5 rounded-2xl px-4 py-3 ${
                        division.coordinator
                          ? "border-2 border-brand bg-brand-tint"
                          : "border border-line bg-white"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`flex size-10 shrink-0 items-center justify-center rounded-[10px] text-[13px] font-bold ${
                          division.coordinator
                            ? "bg-brand text-white"
                            : "bg-page text-soft"
                        }`}
                      >
                        {badge[division.id]}
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="font-semibold">{division.name}</span>
                        <span className="text-[13px] text-muted">
                          {division.coordinator
                            ? "Service coordinator · sees every position"
                            : `${tasks} tasks across the service`}
                        </span>
                      </span>
                      <Icon name="forward" className="size-4.5 text-muted" />
                    </Link>
                  </li>
                );
              })}
            </ul>
            <Link
              href={pageUrl("/history", selection)}
              className={`${secondaryButton} text-brand`}
            >
              Past weeks
            </Link>
          </PageBody>
        );
      }}
    </WithSop>
  );
}
