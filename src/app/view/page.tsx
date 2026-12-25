import { Suspense } from "react";
import { RoleScreen } from "@/components/role-screen";

export default function Page() {
  // Reading the query string needs a Suspense boundary in a static export.
  return (
    <Suspense>
      <RoleScreen />
    </Suspense>
  );
}
