import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, ClipboardCheck, Search } from "lucide-react";
import { useMemo } from "react";
import { EventCard } from "@/components/EventCard";
import { Button } from "@/components/ui/button";
import { CATEGORIES, filterEvents, isRegistered, seatsLeft } from "@/lib/campus-logic";
import { useCampus, useCurrentUser } from "@/lib/campus-store";

const steps = [
  { icon: Search, title: "Browse", text: "Search every event on campus and filter by category or date." },
  { icon: CalendarDays, title: "Register", text: "Reserve your seat in one click while places are still open." },
  { icon: ClipboardCheck, title: "Keep track", text: "See everything you signed up for in one list, and cancel if plans change." },
];

export default function HomePage() {
  const state = useCampus();
  const user = useCurrentUser();
  const now = useMemo(() => new Date(), []);
  const upcoming = filterEvents(state.events, { when: "upcoming" }, now).slice(0, 3);

  return (
    <>
      <section className="border-b-2 border-ink bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-[1.3fr_1fr] md:items-end md:py-24">
          <div>
            <p className="mb-4 inline-block rounded-full bg-highlight px-3 py-1 text-xs font-semibold uppercase tracking-widest text-highlight-foreground">
              Campus Event Management
            </p>
            <h1 className="text-5xl font-extrabold leading-[0.95] sm:text-6xl md:text-7xl">
              Everything happening on campus, in one place.
            </h1>
            <p className="mt-6 max-w-xl text-lg opacity-90">
              Hackathons, cultural nights, matches and workshops. Find what's on, register in a
              click and never lose track of what you signed up for.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-highlight text-highlight-foreground hover:bg-highlight/90">
                <Link to="/events">
                  Browse all events <ArrowRight />
                </Link>
              </Button>
              {!user && (
                <Button asChild size="lg" variant="outline" className="border-primary-foreground bg-transparent text-primary-foreground hover:bg-primary-foreground hover:text-primary">
                  <Link to="/register">Create student account</Link>
                </Button>
              )}
              {user?.role === "student" && (
                <Button asChild size="lg" variant="outline" className="border-primary-foreground bg-transparent text-primary-foreground hover:bg-primary-foreground hover:text-primary">
                  <Link to="/dashboard">Go to my dashboard</Link>
                </Button>
              )}
              {user?.role === "admin" && (
                <Button asChild size="lg" variant="outline" className="border-primary-foreground bg-transparent text-primary-foreground hover:bg-primary-foreground hover:text-primary">
                  <Link to="/admin">Open admin dashboard</Link>
                </Button>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-2 md:justify-end">
            {CATEGORIES.map((category) => (
              <Link
                key={category}
                to="/events"
                search={{ category }}
                className="rounded-full border-2 border-primary-foreground px-4 py-2 text-sm font-semibold transition-colors hover:bg-primary-foreground hover:text-primary"
              >
                {category}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-3xl font-bold sm:text-4xl">Coming up next</h2>
          <Link to="/events" search={{ when: "upcoming" }} className="font-semibold text-primary hover:underline">
            See all upcoming events →
          </Link>
        </div>
        {upcoming.length === 0 ? (
          <p className="rounded-xl border-2 border-dashed border-border p-10 text-center text-muted-foreground">
            No upcoming events yet. Check back soon.
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                seatsLeft={seatsLeft(state, event)}
                past={false}
                registered={!!user && isRegistered(state, user.id, event.id)}
              />
            ))}
          </div>
        )}
      </section>

      <section className="border-t-2 border-ink bg-secondary">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-3xl font-bold sm:text-4xl">How it works</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {steps.map((step, index) => (
              <div key={step.title} className="rounded-xl border-2 border-ink bg-card p-6">
                <div className="flex items-center justify-between">
                  <step.icon className="size-7 text-primary" />
                  <span className="font-display text-4xl font-extrabold text-border">0{index + 1}</span>
                </div>
                <h3 className="mt-4 text-xl font-bold">{step.title}</h3>
                <p className="mt-2 text-muted-foreground">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
