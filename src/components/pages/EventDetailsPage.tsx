import { Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { ArrowLeft, CalendarDays, Clock, MapPin, Users } from "lucide-react";
import { useMemo } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { eventStart, isPast, isRegistered, seatsLeft, seatsTaken } from "@/lib/campus-logic";
import { campusActions, useCampus, useCurrentUser } from "@/lib/campus-store";

export default function EventDetailsPage({ eventId }: { eventId: string }) {
  const state = useCampus();
  const user = useCurrentUser();
  const now = useMemo(() => new Date(), []);
  const event = state.events.find((e) => e.id === eventId);

  if (!event) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="text-3xl font-bold">Event not found</h1>
        <p className="mt-3 text-muted-foreground">It may have been removed by an administrator.</p>
        <Button asChild className="mt-6">
          <Link to="/events">Back to all events</Link>
        </Button>
      </div>
    );
  }

  const start = eventStart(event);
  const past = isPast(event, now);
  const left = seatsLeft(state, event);
  const taken = seatsTaken(state, event.id);
  const registered = !!user && isRegistered(state, user.id, event.id);

  const register = () => {
    const result = campusActions.register(event.id);
    if (result.ok) toast.success("You're registered. See you there!");
    else toast.error(result.error);
  };
  const cancel = () => {
    const result = campusActions.cancel(event.id);
    if (result.ok) toast.success("Your registration was cancelled.");
    else toast.error(result.error);
  };

  const facts = [
    { icon: CalendarDays, label: "Date", value: format(start, "EEEE, d MMMM yyyy") },
    { icon: Clock, label: "Time", value: format(start, "h:mm a") },
    { icon: MapPin, label: "Venue", value: event.venue },
    { icon: Users, label: "Organised by", value: event.organizer },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link to="/events" className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> All events
      </Link>
      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <article className="min-w-0">
          <Badge variant="secondary">{event.category}</Badge>
          <h1 className="mt-3 text-4xl font-extrabold leading-tight sm:text-5xl">{event.title}</h1>
          <p className="mt-6 whitespace-pre-line text-lg leading-relaxed text-muted-foreground">
            {event.description}
          </p>
          <dl className="mt-8 grid gap-4 sm:grid-cols-2">
            {facts.map((fact) => (
              <div key={fact.label} className="flex gap-3 rounded-xl border border-border bg-card p-4">
                <fact.icon className="mt-0.5 size-5 shrink-0 text-primary" />
                <div className="min-w-0">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{fact.label}</dt>
                  <dd className="font-medium">{fact.value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </article>

        <aside className="h-fit rounded-xl border-2 border-ink bg-card p-6 shadow-poster lg:sticky lg:top-24">
          <h2 className="text-xl font-bold">Registration</h2>
          <p className="mt-3 font-display text-4xl font-extrabold">
            {left}
            <span className="text-base font-medium text-muted-foreground"> of {event.capacity} seats left</span>
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-secondary" aria-hidden>
            <div className="h-full bg-primary" style={{ width: `${Math.min(100, (taken / event.capacity) * 100)}%` }} />
          </div>
          <div className="mt-6 space-y-3">
            {past ? (
              <p className="rounded-md bg-muted p-3 text-sm font-medium">This event has ended.</p>
            ) : !user ? (
              <>
                <Button asChild className="w-full" size="lg">
                  <Link to="/login">Sign in to register</Link>
                </Button>
                <p className="text-center text-sm text-muted-foreground">
                  New here?{" "}
                  <Link to="/register" className="font-semibold text-primary hover:underline">
                    Create a student account
                  </Link>
                </p>
              </>
            ) : user.role === "admin" ? (
              <>
                <p className="rounded-md bg-muted p-3 text-sm">Administrators manage events and can't register for them.</p>
                <Button asChild variant="outline" className="w-full">
                  <Link to="/admin/events/$eventId/edit" params={{ eventId: event.id }}>
                    Edit this event
                  </Link>
                </Button>
              </>
            ) : registered ? (
              <>
                <p className="rounded-md bg-accent p-3 text-sm font-semibold text-accent-foreground">
                  You're registered for this event.
                </p>
                <Button variant="outline" className="w-full" onClick={cancel}>
                  Cancel my registration
                </Button>
              </>
            ) : left === 0 ? (
              <p className="rounded-md bg-muted p-3 text-sm font-medium text-destructive">This event is full.</p>
            ) : (
              <Button className="w-full" size="lg" onClick={register}>
                Register for this event
              </Button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
