import type { SopKey } from "./types";

type Page = "/view" | "/checklist" | "/dashboard" | "/history" | "/settings";

/** Which checklist is open, who is looking, and whose list or which week is shown. */
export type Selection = SopKey & { as?: string; show?: string; week?: string };

export function pageUrl(page: Page, selection: Selection): string {
  const params = new URLSearchParams({
    region: selection.regionId,
    service: selection.serviceId,
  });
  if (selection.as) params.set("as", selection.as);
  if (selection.show) params.set("show", selection.show);
  if (selection.week) params.set("week", selection.week);
  return `${page}?${params}`;
}

export function readSelection(params: URLSearchParams): Selection | null {
  const regionId = params.get("region");
  const serviceId = params.get("service");
  if (!regionId || !serviceId) return null;
  return {
    regionId,
    serviceId,
    as: params.get("as") ?? undefined,
    show: params.get("show") ?? undefined,
    week: params.get("week") ?? undefined,
  };
}

const LAST = "smart:last-selection";

export function rememberSelection({ regionId, serviceId }: SopKey) {
  localStorage.setItem(LAST, JSON.stringify({ regionId, serviceId }));
}

export function lastSelection(): SopKey | null {
  const saved = localStorage.getItem(LAST);
  return saved === null ? null : (JSON.parse(saved) as SopKey);
}
