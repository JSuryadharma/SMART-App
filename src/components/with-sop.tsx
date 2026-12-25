"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { readSelection, type Selection } from "@/lib/selection";
import type { Division, Sop } from "@/lib/types";
import { useSop } from "./store-provider";
import { Centered, primaryButton } from "./ui";

function StartOver({ message }: { message: string }) {
  return (
    <Centered>
      <p>{message}</p>
      <Link href="/" className={primaryButton}>
        Choose region and service
      </Link>
    </Centered>
  );
}

/** Loads the SOP named in the address, or sends the person back to the start. */
export function WithSop({
  children,
}: {
  children: (selection: Selection, sop: Sop) => React.ReactNode;
}) {
  const selection = readSelection(useSearchParams());
  if (!selection) return <StartOver message="No checklist is selected." />;
  return <LoadSop selection={selection}>{children}</LoadSop>;
}

function LoadSop({
  selection,
  children,
}: {
  selection: Selection;
  children: (selection: Selection, sop: Sop) => React.ReactNode;
}) {
  const sop = useSop(selection);
  if (sop === undefined) return <Centered>Loading checklist…</Centered>;
  if (sop === null) {
    return <StartOver message="This SOP has not been imported yet." />;
  }
  return children(selection, sop);
}

/** As WithSop, for screens that also need to know who is looking. */
export function WithViewer({
  children,
}: {
  children: (
    selection: Selection,
    sop: Sop,
    viewer: Division,
  ) => React.ReactNode;
}) {
  return (
    <WithSop>
      {(selection, sop) => {
        const viewer = sop.divisions.find((d) => d.id === selection.as);
        return viewer ? (
          children(selection, sop, viewer)
        ) : (
          <StartOver message="This position is no longer in the SOP." />
        );
      }}
    </WithSop>
  );
}
