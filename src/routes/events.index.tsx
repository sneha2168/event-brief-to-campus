import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { PageLoader } from "@/components/PageLoader";
import type { EventFilters } from "@/lib/campus-logic";

// Loaded on demand with React.lazy; Suspense shows the loader meanwhile.
const Page = lazy(() => import("@/components/pages/EventsPage"));

export const Route = createFileRoute("/events/")({
  // Search text and filters live in the URL so a filtered list can be shared or bookmarked.
  validateSearch: (search: Record<string, unknown>): EventFilters => {
    const out: EventFilters = {};
    const q = search["q"];
    const category = search["category"];
    const when = search["when"];
    if (typeof q === "string" && q) out.q = q;
    if (typeof category === "string" && category) out.category = category;
    if (when === "upcoming" || when === "past") out.when = when;
    return out;
  },
  head: () => ({
    meta: [
      { title: "All Events — Quad" },
      { name: "description", content: "Search and filter every event happening on campus." },
      { property: "og:title", content: "All Events — Quad" },
      { property: "og:description", content: "Search and filter every event happening on campus." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RoutePage,
});

function RoutePage() {
  const filters = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <Suspense fallback={<PageLoader />}>
      <Page
        filters={filters}
        onFiltersChange={(next) => void navigate({ to: ".", search: next, replace: true })}
      />
    </Suspense>
  );
}
