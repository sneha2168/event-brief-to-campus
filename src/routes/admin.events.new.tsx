import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { PageLoader } from "@/components/PageLoader";

// Loaded on demand with React.lazy; Suspense shows the loader meanwhile.
const Page = lazy(() =>
  import("@/components/pages/AdminPages").then((m) => ({ default: m.EventFormPage })),
);

export const Route = createFileRoute("/admin/events/new")({
  head: () => ({
    meta: [
      { title: "Add event — Quad" },
      { name: "description", content: "Create a new campus event." },
      { property: "og:title", content: "Add event — Quad" },
      { property: "og:description", content: "Create a new campus event." },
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
