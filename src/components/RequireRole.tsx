import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { CampusUser, Role } from "@/lib/campus-logic";
import { useCurrentUser, useHydrated } from "@/lib/campus-store";
import { PageLoader } from "./PageLoader";

/** Shows its children only to a signed-in user with the given role. */
export function RequireRole({
  role,
  children,
}: {
  role: Role;
  children: (user: CampusUser) => ReactNode;
}) {
  const hydrated = useHydrated();
  const user = useCurrentUser();
  if (!hydrated) return <PageLoader />;
  if (user?.role === role) return <>{children(user)}</>;
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="text-3xl font-bold">
        {role === "admin" ? "Administrators only" : "Students only"}
      </h1>
      <p className="mt-3 text-muted-foreground">
        {user
          ? `You're signed in as ${user.name}, and this page is for ${role === "admin" ? "administrators" : "students"}.`
          : `Sign in with ${role === "admin" ? "an administrator" : "a student"} account to see this page.`}
      </p>
      <div className="mt-6 flex justify-center gap-2">
        <Button asChild>
          <Link to="/login">Sign in</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/events">Browse events</Link>
        </Button>
      </div>
    </div>
  );
}
