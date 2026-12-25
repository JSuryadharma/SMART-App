import { Suspense } from "react";
import { SettingsScreen } from "@/components/settings/settings-screen";

export default function Page() {
  // Reading the query string needs a Suspense boundary in a static export.
  return (
    <Suspense>
      <SettingsScreen />
    </Suspense>
  );
}
