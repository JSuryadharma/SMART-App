import { Suspense } from "react";
import { HistoryScreen } from "@/components/history-screen";

export default function Page() {
  // Reading the query string needs a Suspense boundary in a static export.
  return (
    <Suspense>
      <HistoryScreen />
    </Suspense>
  );
}
