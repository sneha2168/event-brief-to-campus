import { Link, useNavigate } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { campusActions, useCurrentUser } from "@/lib/campus-store";

const linkClass =
  "rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground";
const activeProps = { className: "text-foreground bg-secondary" };

export function SiteHeader() {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const signOut = () => {
    campusActions.signOut();
    close();
    void navigate({ to: "/" });
  };

  const links = (
    <>
      <Link to="/" className={linkClass} activeProps={activeProps} activeOptions={{ exact: true }} onClick={close}>
        Home
      </Link>
      <Link to="/events" className={linkClass} activeProps={activeProps} onClick={close}>
        All Events
      </Link>
      {user?.role === "student" && (
        <>
          <Link to="/dashboard" className={linkClass} activeProps={activeProps} onClick={close}>
            Dashboard
          </Link>
          <Link to="/my-registrations" className={linkClass} activeProps={activeProps} onClick={close}>
            My Registrations
          </Link>
        </>
      )}
      {user?.role === "admin" && (
        <Link to="/admin" className={linkClass} activeProps={activeProps} onClick={close}>
          Admin Dashboard
        </Link>
      )}
    </>
  );

  const account = user ? (
    <>
      <span className="px-3 text-sm text-muted-foreground">
        {user.name}
        {user.role === "admin" ? " (admin)" : ""}
      </span>
      <Button variant="outline" size="sm" onClick={signOut}>
        Sign out
      </Button>
    </>
  ) : (
    <>
      <Button asChild variant="ghost" size="sm">
        <Link to="/login" onClick={close}>
          Sign in
        </Link>
      </Button>
      <Button asChild size="sm">
        <Link to="/register" onClick={close}>
          Student sign up
        </Link>
      </Button>
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link to="/" className="font-display text-2xl font-extrabold tracking-tight" onClick={close}>
          Quad<span className="text-primary">.</span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {links}
        </nav>
        <div className="hidden items-center gap-2 md:flex">{account}</div>
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X /> : <Menu />}
        </Button>
      </div>
      {open && (
        <div className="border-t border-border px-4 pb-4 md:hidden">
          <nav aria-label="Mobile" className="flex flex-col py-2">
            {links}
          </nav>
          <div className="flex flex-wrap items-center gap-2">{account}</div>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t-2 border-ink bg-ink text-ink-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="font-display text-lg font-bold">Quad — Campus Events</p>
        <p className="opacity-70">Campus Event Management System · Capstone project</p>
      </div>
    </footer>
  );
}
