import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { PageLoader } from "@/components/PageLoader";

// Loaded on demand with React.lazy; Suspense shows the loader meanwhile.
const Page = lazy(() =>
  import("@/components/pages/StudentPages").then((m) => ({ default: m.StudentDashboardPage })),
);

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Student Dashboard — Quad" },
      { name: "description", content: "Your upcoming campus events and suggestions at a glance." },
      { property: "og:title", content: "Student Dashboard — Quad" },
      { property: "og:description", content: "Your upcoming campus events and suggestions at a glance." },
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
