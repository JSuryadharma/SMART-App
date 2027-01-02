import Link from "next/link";
import { pageUrl, type Selection } from "@/lib/selection";

const TABS = [
  { page: "dashboard", label: "Dashboard" },
  { page: "checklist", label: "My tasks" },
  { page: "history", label: "Histori" },
] as const;

export function CoordinatorTabs({
  selection,
  active,
}: {
  selection: Selection;
  active: (typeof TABS)[number]["page"];
}) {
  return (
    <nav className="sticky bottom-0 border-t border-line bg-card pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto grid max-w-lg grid-cols-3 px-3 py-1.5">
        {TABS.map(({ page, label }) => (
          <Link
            key={page}
            href={pageUrl(`/${page}`, {
              ...selection,
              show: undefined,
              week: undefined,
            })}
            aria-current={page === active ? "page" : undefined}
            className="flex min-h-12 items-center justify-center rounded-lg text-[13px] font-semibold text-muted aria-[current]:bg-brand-tint aria-[current]:text-brand-ink"
          >
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
