import Link from "next/link";
import { pageUrl, type Selection } from "@/lib/selection";
import { Icon } from "./ui";

const TABS = [
  { page: "dashboard", label: "Dashboard", icon: "dashboard" },
  { page: "checklist", label: "My tasks", icon: "tasks" },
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
      <div className="mx-auto grid max-w-lg grid-cols-2 px-3 py-1.5">
        {TABS.map(({ page, label, icon }) => (
          <Link
            key={page}
            href={pageUrl(`/${page}`, { ...selection, show: undefined })}
            aria-current={page === active ? "page" : undefined}
            className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-lg text-xs font-semibold text-muted aria-[current]:bg-brand-tint aria-[current]:text-brand-ink"
          >
            <Icon name={icon} />
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
