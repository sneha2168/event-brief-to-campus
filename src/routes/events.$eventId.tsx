import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { PageLoader } from "@/components/PageLoader";

// Loaded on demand with React.lazy; Suspense shows the loader meanwhile.
const Page = lazy(() => import("@/components/pages/EventDetailsPage"));

export const Route = createFileRoute("/events/$eventId")({
  head: () => ({
    meta: [
      { title: "Event details — Quad" },
      { name: "description", content: "Date, venue and seats left for this campus event, with one-click registration." },
      { property: "og:title", content: "Event details — Quad" },
      { property: "og:description", content: "Date, venue and seats left for this campus event, with one-click registration." },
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
