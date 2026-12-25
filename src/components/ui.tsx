import Link from "next/link";

const PATHS = {
  back: ["M15 18l-6-6 6-6"],
  forward: ["M9 18l6-6-6-6"],
  down: ["M6 9l6 6 6-6"],
  up: ["M6 15l6-6 6 6"],
  check: ["M5 12l5 5 9-10"],
  clock: ["M12 3a9 9 0 100 18 9 9 0 000-18z", "M12 7v5l3 2"],
  warning: [
    "M12 9v4M12 17h.01",
    "M10.3 3.9L2 18a2 2 0 001.7 3h16.6a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z",
  ],
};

export function Icon({
  name,
  className = "size-5",
}: {
  name: keyof typeof PATHS;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {PATHS[name].map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  );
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
      className="flex size-11 items-center justify-center rounded-xl border border-line bg-white"
    >
      <Icon name="back" />
    </Link>
  );
}

export const primaryButton =
  "flex min-h-13 items-center justify-center rounded-xl bg-brand px-5 text-base font-semibold text-white disabled:bg-line disabled:text-muted";
export const secondaryButton =
  "flex min-h-11 items-center justify-center rounded-xl border border-line bg-white px-4 text-sm font-semibold disabled:text-muted";

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-xs font-semibold tracking-wider text-muted uppercase">
      {children}
    </h2>
  );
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
  now: "bg-now text-[#3d2800]",
  alert: "bg-alert-tint text-alert-ink",
  brand: "bg-brand-tint text-brand",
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
      className={`shrink-0 rounded-full px-2 py-1 text-[11px] leading-none font-bold tracking-wide uppercase ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}
