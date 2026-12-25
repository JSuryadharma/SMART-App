export type Named = { id: string; name: string };

/** Regions and services, listed on the first screen. */
export type Catalog = { regions: Named[]; services: Named[] };

/** A division is the role a volunteer views the checklist as. */
export type Division = Named & {
  /** The service coordinator sees every division and moves the timeline. */
  coordinator: boolean;
};

export type Slot = {
  id: string;
  label: string;
  sub: string;
  /** Heading the slot is listed under, e.g. "Before service" or "D-Day". */
  group: string;
};

export type Item = {
  id: string;
  divisionId: string;
  slotId: string;
  text: string;
};

/** The checklist for one service in one region. Array order is display order. */
export type Sop = {
  divisions: Division[];
  slots: Slot[];
  items: Item[];
};

/** One week of one SOP: where the service is now, and what has been ticked. */
export type Run = {
  slotId: string | null;
  done: Record<string, true>;
};

export type SopKey = { regionId: string; serviceId: string };
