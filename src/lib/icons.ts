import type { Division } from "./types";

/**
 * Icons for positions and services are picked from the name, so ones that are
 * added or imported in Settings get a fitting icon without choosing it.
 */
const POSITIONS = [
  [/depan/i, "front"],
  [/kiri/i, "left"],
  [/kanan/i, "right"],
  [/teleprompter/i, "prompter"],
  [/multimedia/i, "video"],
] as const;

const SERVICES = [
  [/kudus/i, "communion"],
  [/perpuluhan/i, "offering"],
  [/birthday|ulang tahun/i, "birthday"],
  [/ibadah/i, "church"],
] as const;

export function positionIcon({ name, coordinator }: Division) {
  if (coordinator) return "coordinator";
  return POSITIONS.find(([pattern]) => pattern.test(name))?.[1] ?? "person";
}

export function serviceIcon(name: string) {
  return SERVICES.find(([pattern]) => pattern.test(name))?.[1] ?? "calendar";
}
