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

/** A slot's label with its detail, since several slots can share a label. */
export function slotName({ label, sub }: { label: string; sub: string }) {
  return [label, sub].filter(Boolean).join(" · ");
}
