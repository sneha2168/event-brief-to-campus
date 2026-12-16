import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { PageLoader } from "@/components/PageLoader";

// Loaded on demand with React.lazy; Suspense shows the loader meanwhile.
const Page = lazy(() => import("@/components/pages/HomePage"));

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Quad — Campus Events" },
      { name: "description", content: "Find campus events, register in a click and keep track of everything you signed up for." },
      { property: "og:title", content: "Quad — Campus Events" },
      { property: "og:description", content: "Find campus events, register in a click and keep track of everything you signed up for." },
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
