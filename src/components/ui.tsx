import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Eye,
  FileSpreadsheet,
  History,
  Moon,
  Plus,
  Settings,
  Sun,
  TriangleAlert,
} from "lucide-react";
import Link from "next/link";

const ICONS = {
  back: ChevronLeft,
  forward: ChevronRight,
  down: ChevronDown,
  up: ChevronUp,
  check: Check,
  add: Plus,
  warning: TriangleAlert,
  sun: Sun,
  moon: Moon,
  eye: Eye,
  timeline: Clock,
  history: History,
  settings: Settings,
  excel: FileSpreadsheet,
};

type IconName = keyof typeof ICONS;

export function Icon({
  name,
  className = "size-5",
}: {
  name: IconName;
  className?: string;
}) {
  const Drawing = ICONS[name];
  return <Drawing aria-hidden="true" className={`shrink-0 ${className}`} />;
}

export function Centered({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center text-sm text-muted">
      {children}
    </main>
  );
}

export function PageBody({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col gap-6 px-5 pt-[calc(24px+env(safe-area-inset-top))] pb-[calc(24px+env(safe-area-inset-bottom))]">
      {children}
    </main>
  );
}

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="flex size-11 items-center justify-center rounded-xl border border-line bg-card"
    >
      <Icon name="back" />
    </Link>
  );
}

export const primaryButton =
  "flex min-h-13 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-base font-semibold text-white disabled:bg-line disabled:text-muted";
export const secondaryButton =
  "flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-card px-4 text-sm font-semibold disabled:text-muted";

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-sm font-semibold text-muted">{children}</h2>;
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <span className="block h-1.5 w-full overflow-hidden rounded-full bg-line">
      <span
        className="block h-full rounded-full bg-brand transition-[width] motion-reduce:transition-none"
        style={{ width: `${value}%` }}
      />
    </span>
  );
}

const TONES = {
  now: "bg-now text-on-now",
  alert: "bg-alert-tint text-alert-ink",
  brand: "bg-brand-tint text-brand-ink",
  plain: "bg-page text-soft",
};

export function Chip({
  tone,
  children,
}: {
  tone: keyof typeof TONES;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`relative flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[11px] leading-none font-bold tracking-wide uppercase ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}

/** "1 of 3 completed", with a check once everything is. */
export function Completed({ done, total }: { done: number; total: number }) {
  const complete = total > 0 && done === total;
  return (
    <span
      className={`flex shrink-0 items-center gap-1 text-[13px] font-normal ${
        complete ? "text-brand-ink" : "text-soft"
      }`}
    >
      {complete && <Icon name="check" className="size-4" />}
      {total === 0 ? "No tasks" : `${done} of ${total} completed`}
    </span>
  );
}

/** How many tasks were left undone in one slot that has passed. */
export function MissedChip({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <Chip tone="alert">
      <Icon name="warning" className="size-3.5" />
      {count} missed
    </Chip>
  );
}
