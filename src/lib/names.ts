import type { Named } from "./types";

/** "STAGEMAN KIRI" -> "Stageman Kiri", keeping short acronyms such as SC and SM. */
export function tidyCase(text: string): string {
  if (text !== text.toUpperCase()) return text;
  return text.replace(/\p{L}+/gu, (word) =>
    word.length <= 2 ? word : word[0] + word.slice(1).toLowerCase(),
  );
}

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** A readable id for `name` that is not in `taken` yet. */
export function uniqueSlug(name: string, taken: Iterable<string>): string {
  const used = new Set(taken);
  const base = slugify(name) || "item";
  let id = base;
  for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
  return id;
}

export function newId(): string {
  // randomUUID needs a secure context, which a LAN address used for testing is not.
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function initials(name: string): string {
  const words = name.split(/\s+/).filter(Boolean);
  if (words.length > 1) return (words[0][0] + words.at(-1)![0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

/** Badge text per division id; clashes such as Kiri/Kanan get one more letter. */
export function badges(divisions: Named[]): Record<string, string> {
  const result: Record<string, string> = {};
  for (const division of divisions) {
    const short = initials(division.name);
    const clash = divisions.some(
      (other) => other.id !== division.id && initials(other.name) === short,
    );
    const lastWord = division.name.split(/\s+/).at(-1) ?? "";
    result[division.id] = clash
      ? short + (lastWord[1] ?? "").toLowerCase()
      : short;
  }
  return result;
}
