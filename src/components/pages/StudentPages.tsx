import { Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { useMemo } from "react";
import { toast } from "sonner";
import { EventCard } from "@/components/EventCard";
import { RequireRole } from "@/components/RequireRole";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  eventStart,
  filterEvents,
  isPast,
  isRegistered,
  seatsLeft,
  sortByDate,
  type CampusEvent,
  type CampusUser,
} from "@/lib/campus-logic";
import { campusActions, useCampus } from "@/lib/campus-store";

function useMyEvents(user: CampusUser) {
  const state = useCampus();
  const now = useMemo(() => new Date(), []);
  const mine = sortByDate(state.events.filter((e) => isRegistered(state, user.id, e.id)));
  return {
    state,
    now,
    upcoming: mine.filter((e) => !isPast(e, now)),
    past: mine.filter((e) => isPast(e, now)).reverse(),
  };
}

function Dashboard({ user }: { user: CampusUser }) {
  const { state, now, upcoming, past } = useMyEvents(user);
  const next = upcoming[0];
  const suggestions = filterEvents(state.events, { when: "upcoming" }, now)
    .filter((e) => !isRegistered(state, user.id, e.id) && seatsLeft(state, e) > 0)
    .slice(0, 3);
  const stats = [
    { label: "Upcoming registrations", value: upcoming.length },
    { label: "Events attended", value: past.length },
    { label: "Open events to explore", value: suggestions.length === 0 ? 0 : filterEvents(state.events, { when: "upcoming" }, now).length - upcoming.length },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="text-sm font-semibold uppercase tracking-widest text-primary">Student Dashboard</p>
      <h1 className="mt-1 text-4xl font-extrabold sm:text-5xl">Hi, {user.name.split(" ")[0]}</h1>
      <p className="mt-2 text-muted-foreground">
        {user.department} · Student ID {user.studentId}
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border-2 border-ink bg-card p-5">
            <p className="font-display text-4xl font-extrabold">{stat.value}</p>
            <p className="text-sm text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>

      <section className="mt-10 rounded-xl border-2 border-ink bg-highlight p-6 text-highlight-foreground">
        <h2 className="text-sm font-semibold uppercase tracking-widest">Your next event</h2>
        {next ? (
          <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-display text-3xl font-extrabold">{next.title}</p>
              <p className="mt-1">
                {format(eventStart(next), "EEEE, d MMMM · h:mm a")} · {next.venue}
              </p>
            </div>
            <Button asChild variant="outline" className="border-ink bg-card">
              <Link to="/my-registrations">View my registrations</Link>
            </Button>
          </div>
        ) : (
          <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
            <p className="font-display text-2xl font-bold">Nothing booked yet.</p>
            <Button asChild variant="outline" className="border-ink bg-card">
              <Link to="/events">Find an event</Link>
            </Button>
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">You might like</h2>
        {suggestions.length === 0 ? (
          <p className="mt-4 text-muted-foreground">You're registered for everything that's open. Nice.</p>
        ) : (
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {suggestions.map((event) => (
              <EventCard key={event.id} event={event} seatsLeft={seatsLeft(state, event)} past={false} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function RegistrationRow({ event, past }: { event: CampusEvent; past: boolean }) {
  const cancel = () => {
    const result = campusActions.cancel(event.id);
    if (result.ok) toast.success(`Cancelled your place at ${event.title}.`);
    else toast.error(result.error);
  };
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-xl border-2 border-ink bg-card p-4">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{event.category}</Badge>
          {past && <Badge variant="outline">Ended</Badge>}
        </div>
        <Link
          to="/events/$eventId"
          params={{ eventId: event.id }}
          className="mt-1 block truncate font-display text-xl font-bold hover:text-primary"
        >
          {event.title}
        </Link>
        <p className="text-sm text-muted-foreground">
          {format(eventStart(event), "EEE, d MMM yyyy · h:mm a")} · {event.venue}
        </p>
      </div>
      {!past && (
        <Button variant="outline" size="sm" onClick={cancel} aria-label={`Cancel registration for ${event.title}`}>
          Cancel
        </Button>
      )}
    </li>
  );
}

function MyRegistrations({ user }: { user: CampusUser }) {
  const { upcoming, past } = useMyEvents(user);
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-4xl font-extrabold sm:text-5xl">My Registrations</h1>
      <p className="mt-2 text-muted-foreground">Every event you've signed up for.</p>

      <h2 className="mt-8 text-2xl font-bold">Upcoming ({upcoming.length})</h2>
      {upcoming.length === 0 ? (
        <div className="mt-4 rounded-xl border-2 border-dashed border-border p-10 text-center">
          <p className="text-muted-foreground">You haven't registered for any upcoming events.</p>
          <Button asChild className="mt-4">
            <Link to="/events">Browse events</Link>
          </Button>
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {upcoming.map((event) => (
            <RegistrationRow key={event.id} event={event} past={false} />
          ))}
        </ul>
      )}

      {past.length > 0 && (
        <>
          <h2 className="mt-10 text-2xl font-bold">Past ({past.length})</h2>
          <ul className="mt-4 space-y-3">
            {past.map((event) => (
              <RegistrationRow key={event.id} event={event} past />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export function StudentDashboardPage() {
  return <RequireRole role="student">{(user) => <Dashboard user={user} />}</RequireRole>;
}

export function MyRegistrationsPage() {
  return <RequireRole role="student">{(user) => <MyRegistrations user={user} />}</RequireRole>;
}
