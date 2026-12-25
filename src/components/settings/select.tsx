import type { Named } from "@/lib/types";

export function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Named[];
  onChange: (id: string) => void;
}) {
  return (
    <label className="flex min-w-0 flex-col gap-1 text-[13px] text-muted">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-12 w-full rounded-xl border border-[#8b94a1] bg-white px-3 text-base text-ink"
      >
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.name}
          </option>
        ))}
      </select>
    </label>
  );
}
