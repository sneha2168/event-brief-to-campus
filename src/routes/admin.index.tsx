import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { PageLoader } from "@/components/PageLoader";

// Loaded on demand with React.lazy; Suspense shows the loader meanwhile.
const Page = lazy(() =>
  import("@/components/pages/AdminPages").then((m) => ({ default: m.AdminDashboardPage })),
);

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard — Quad" },
      { name: "description", content: "Add, edit and delete campus events and see registrations." },
      { property: "og:title", content: "Admin Dashboard — Quad" },
      { property: "og:description", content: "Add, edit and delete campus events and see registrations." },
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
