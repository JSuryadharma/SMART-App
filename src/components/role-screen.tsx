"use client";

import Link from "next/link";
import { positionIcon } from "@/lib/icons";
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
        return (
          <PageBody>
            <div className="flex items-center gap-3">
              <BackLink href="/" label="Back to region" />
              <div className="min-w-0 flex-1">
                <h1 className="text-[22px] leading-tight font-bold">View as</h1>
                <p className="truncate text-[13px] text-muted">
                  {[region?.name, service?.name].filter(Boolean).join(" · ")}
                </p>
              </div>
              <Link
                href={pageUrl("/history", selection)}
                className={`${secondaryButton} text-brand-ink`}
              >
                <Icon name="history" />
                Histori
              </Link>
            </div>
            <ul className="flex flex-col gap-2.5">
              {sop.divisions.map((division) => (
                  <li key={division.id}>
                    <Link
                      href={pageUrl(
                        division.coordinator ? "/dashboard" : "/checklist",
                        { ...selection, as: division.id, show: undefined },
                      )}
                      className={`flex min-h-16 items-center gap-3.5 rounded-2xl px-4 py-3 ${
                        division.coordinator
                          ? "border-2 border-brand bg-brand-tint"
                          : "border border-line bg-card"
                      }`}
                    >
                      <span
                        className={`flex size-10 shrink-0 items-center justify-center rounded-[10px] ${
                          division.coordinator
                            ? "bg-brand text-white"
                            : "bg-page text-soft"
                        }`}
                      >
                        <Icon name={positionIcon(division)} />
                      </span>
                      <span className="min-w-0 flex-1 font-semibold">
                        {division.name}
                      </span>
                      <Icon name="forward" className="size-4.5 text-muted" />
                    </Link>
                  </li>
              ))}
            </ul>
          </PageBody>
        );
      }}
    </WithSop>
  );
}
