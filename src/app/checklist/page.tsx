import { Suspense } from "react";
import { ChecklistScreen } from "@/components/checklist-screen";

export default function Page() {
  // Reading the query string needs a Suspense boundary in a static export.
  return (
    <Suspense>
      <ChecklistScreen />
    </Suspense>
  );
}
