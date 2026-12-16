import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { PageLoader } from "@/components/PageLoader";

// Loaded on demand with React.lazy; Suspense shows the loader meanwhile.
const Page = lazy(() =>
  import("@/components/pages/StudentPages").then((m) => ({ default: m.MyRegistrationsPage })),
);

export const Route = createFileRoute("/my-registrations")({
  head: () => ({
    meta: [
      { title: "My Registrations — Quad" },
      { name: "description", content: "Every campus event you have registered for." },
      { property: "og:title", content: "My Registrations — Quad" },
      { property: "og:description", content: "Every campus event you have registered for." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RoutePage,
});

function RoutePage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Page />
    </Suspense>
  );
}
