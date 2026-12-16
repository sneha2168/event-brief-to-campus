import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { PageLoader } from "@/components/PageLoader";

// Loaded on demand with React.lazy; Suspense shows the loader meanwhile.
const Page = lazy(() =>
  import("@/components/pages/AdminPages").then((m) => ({ default: m.EventFormPage })),
);

export const Route = createFileRoute("/admin/events/$eventId/edit")({
  head: () => ({
    meta: [
      { title: "Edit event — Quad" },
      { name: "description", content: "Update the details of a campus event." },
      { property: "og:title", content: "Edit event — Quad" },
      { property: "og:description", content: "Update the details of a campus event." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RoutePage,
});

function RoutePage() {
  const { eventId } = Route.useParams();
  return (
    <Suspense fallback={<PageLoader />}>
      <Page eventId={eventId} />
    </Suspense>
  );
}
