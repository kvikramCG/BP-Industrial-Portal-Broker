import { Suspense } from "react";
import UserIdFoundPage from "./UserIdFoundPage";

export default function UserIdFoundRoute() {
  return (
    <Suspense fallback={null}>
      <UserIdFoundPage />
    </Suspense>
  );
}
