import { Link, useNavigate } from "@tanstack/react-router";
import { format } from "date-fns";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { RequireRole } from "@/components/RequireRole";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  CATEGORIES,
  eventStart,
  isPast,
  seatsTaken,
  sortByDate,
  type CampusEvent,
} from "@/lib/campus-logic";
import { campusActions, useCampus } from "@/lib/campus-store";

function AdminDashboard() {
  const state = useCampus();
  const now = useMemo(() => new Date(), []);
  const [toDelete, setToDelete] = useState<CampusEvent | null>(null);
  const events = sortByDate(state.events);
  const stats = [
    { label: "Total events", value: events.length },
    { label: "Upcoming events", value: events.filter((e) => !isPast(e, now)).length },
    { label: "Total registrations", value: state.registrations.length },
    { label: "Student accounts", value: state.users.filter((u) => u.role === "student").length },
  ];

  const confirmDelete = () => {
    if (!toDelete) return;
    const result = campusActions.deleteEvent(toDelete.id);
    if (result.ok) toast.success(`Deleted “${toDelete.title}”.`);
    else toast.error(result.error);
    setToDelete(null);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Admin Dashboard</p>
          <h1 className="mt-1 text-4xl font-extrabold sm:text-5xl">Manage events</h1>
        </div>
        <Button asChild size="lg">
          <Link to="/admin/events/new">
            <Plus /> Add event
          </Link>
        </Button>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border-2 border-ink bg-card p-5">
            <p className="font-display text-4xl font-extrabold">{stat.value}</p>
            <p className="text-sm text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>

      {events.length === 0 ? (
        <p className="mt-8 rounded-xl border-2 border-dashed border-border p-10 text-center text-muted-foreground">
          No events yet. Add the first one.
        </p>
      ) : (
        <ul className="mt-8 divide-y divide-border overflow-hidden rounded-xl border-2 border-ink bg-card">
          {events.map((event) => {
            const taken = seatsTaken(state, event.id);
            return (
              <li key={event.id} className="grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">{event.category}</Badge>
                    {isPast(event, now) && <Badge variant="outline">Ended</Badge>}
                  </div>
                  <Link
                    to="/events/$eventId"
                    params={{ eventId: event.id }}
                    className="mt-1 block truncate font-display text-lg font-bold hover:text-primary"
                  >
                    {event.title}
                  </Link>
                  <p className="text-sm text-muted-foreground">
                    {format(eventStart(event), "d MMM yyyy · h:mm a")} · {event.venue} ·{" "}
                    <span className="font-medium text-foreground">
                      {taken}/{event.capacity} registered
                    </span>
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button asChild variant="outline" size="sm">
                    <Link to="/admin/events/$eventId/edit" params={{ eventId: event.id }} aria-label={`Edit ${event.title}`}>
                      <Pencil /> Edit
                    </Link>
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => setToDelete(event)} aria-label={`Delete ${event.title}`}>
                    <Trash2 /> Delete
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <AlertDialog open={!!toDelete} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this event?</AlertDialogTitle>
            <AlertDialogDescription>
              “{toDelete?.title}” and all of its student registrations will be removed. This can't be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep event</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Delete event</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

const selectClass =
  "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring";

function EventForm({ eventId }: { eventId?: string }) {
  const state = useCampus();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const existing = eventId ? state.events.find((e) => e.id === eventId) : undefined;

  if (eventId && !existing) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="text-3xl font-bold">Event not found</h1>
        <Button asChild className="mt-6">
          <Link to="/admin">Back to admin dashboard</Link>
        </Button>
      </div>
    );
  }

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const value = (key: string) => String(data.get(key) ?? "").trim();
    const result = campusActions.saveEvent({
      ...(existing ? { id: existing.id } : {}),
      title: value("title"),
      description: value("description"),
      category: value("category"),
      date: value("date"),
      time: value("time"),
      venue: value("venue"),
      organizer: value("organizer"),
      capacity: Number(value("capacity")),
    });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    toast.success(existing ? "Event updated." : "Event added.");
    void navigate({ to: "/admin" });
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to="/admin" className="text-sm font-medium text-muted-foreground hover:text-foreground">
        ← Admin dashboard
      </Link>
      <h1 className="mt-4 text-4xl font-extrabold">{existing ? "Edit event" : "Add event"}</h1>
      <form onSubmit={submit} noValidate className="mt-6 space-y-4 rounded-xl border-2 border-ink bg-card p-6 shadow-poster">
        <div className="space-y-1.5">
          <Label htmlFor="title">Title</Label>
          <Input id="title" name="title" defaultValue={existing?.title} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="description">Description</Label>
          <Textarea id="description" name="description" rows={4} defaultValue={existing?.description} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="category">Category</Label>
            <select id="category" name="category" className={selectClass} defaultValue={existing?.category ?? CATEGORIES[0]}>
              {Array.from(new Set([...CATEGORIES, ...(existing ? [existing.category] : [])])).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="capacity">Capacity (seats)</Label>
            <Input id="capacity" name="capacity" type="number" min={1} step={1} defaultValue={existing?.capacity ?? 50} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="date">Date</Label>
            <Input id="date" name="date" type="date" defaultValue={existing?.date} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="time">Start time</Label>
            <Input id="time" name="time" type="time" defaultValue={existing?.time} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="venue">Venue</Label>
            <Input id="venue" name="venue" defaultValue={existing?.venue} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="organizer">Organised by</Label>
            <Input id="organizer" name="organizer" defaultValue={existing?.organizer} />
          </div>
        </div>
        {error && (
          <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm font-medium text-destructive">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-2 pt-2">
          <Button type="submit" size="lg">
            {existing ? "Save changes" : "Add event"}
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link to="/admin">Cancel</Link>
          </Button>
        </div>
      </form>
    </div>
  );
}

export function AdminDashboardPage() {
  return <RequireRole role="admin">{() => <AdminDashboard />}</RequireRole>;
}

export function EventFormPage({ eventId }: { eventId?: string }) {
  return (
    <RequireRole role="admin">
      {() => (eventId ? <EventForm eventId={eventId} /> : <EventForm />)}
    </RequireRole>
  );
}
