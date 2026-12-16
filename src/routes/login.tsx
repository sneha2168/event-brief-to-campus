import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { PageLoader } from "@/components/PageLoader";

// Loaded on demand with React.lazy; Suspense shows the loader meanwhile.
const Page = lazy(() =>
  import("@/components/pages/AuthPages").then((m) => ({ default: m.LoginPage })),
);

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — Quad" },
      { name: "description", content: "Sign in as a student or administrator." },
      { property: "og:title", content: "Sign in — Quad" },
      { property: "og:description", content: "Sign in as a student or administrator." },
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
