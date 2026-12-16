import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { PageLoader } from "@/components/PageLoader";

// Loaded on demand with React.lazy; Suspense shows the loader meanwhile.
const Page = lazy(() =>
  import("@/components/pages/AuthPages").then((m) => ({ default: m.RegisterPage })),
);

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Student sign up — Quad" },
      { name: "description", content: "Create a student account to register for campus events." },
      { property: "og:title", content: "Student sign up — Quad" },
      { property: "og:description", content: "Create a student account to register for campus events." },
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
