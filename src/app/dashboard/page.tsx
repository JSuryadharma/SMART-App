import { Suspense } from "react";
import { DashboardScreen } from "@/components/dashboard-screen";

export default function Page() {
  // Reading the query string needs a Suspense boundary in a static export.
  return (
    <Suspense>
      <DashboardScreen />
    </Suspense>
  );
}
