import { Search, X } from "lucide-react";
import { useMemo } from "react";
import { EventCard } from "@/components/EventCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CATEGORIES,
  filterEvents,
  isPast,
  isRegistered,
  seatsLeft,
  type EventFilters,
} from "@/lib/campus-logic";
import { useCampus, useCurrentUser } from "@/lib/campus-store";

const selectClass =
  "h-9 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring";

export default function EventsPage({
  filters,
  onFiltersChange,
}: {
  filters: EventFilters;
  onFiltersChange: (next: EventFilters) => void;
}) {
  const state = useCampus();
  const user = useCurrentUser();
  const now = useMemo(() => new Date(), []);
  const categories = useMemo(
    () => Array.from(new Set([...CATEGORIES, ...state.events.map((e) => e.category)])),
    [state.events],
  );
  const results = useMemo(
    () => filterEvents(state.events, filters, now),
    [state.events, filters, now],
  );
  const hasFilters = !!(filters.q || filters.category || (filters.when && filters.when !== "all"));

  const update = (patch: EventFilters) => {
    const merged = { ...filters, ...patch };
    const next: EventFilters = {};
    if (merged.q) next.q = merged.q;
    if (merged.category) next.category = merged.category;
    if (merged.when && merged.when !== "all") next.when = merged.when;
    onFiltersChange(next);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-4xl font-extrabold sm:text-5xl">All Events</h1>
      <p className="mt-2 text-muted-foreground">Search by name, venue or organiser, or narrow the list down.</p>

      <div className="mt-6 grid gap-3 rounded-xl border-2 border-ink bg-card p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto]">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search events"
            placeholder="Search events…"
            className="pl-9"
            value={filters.q ?? ""}
            onChange={(e) => update({ q: e.target.value })}
          />
        </div>
        <select
          aria-label="Category"
          className={selectClass}
          value={filters.category ?? ""}
          onChange={(e) => update({ category: e.target.value })}
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        <select
          aria-label="Date"
          className={selectClass}
          value={filters.when ?? "all"}
          onChange={(e) => update({ when: e.target.value === "upcoming" ? "upcoming" : e.target.value === "past" ? "past" : "all" })}
        >
          <option value="all">Any date</option>
          <option value="upcoming">Upcoming</option>
          <option value="past">Past</option>
        </select>
        <Button variant="outline" disabled={!hasFilters} onClick={() => onFiltersChange({})}>
          <X /> Clear
        </Button>
      </div>

      <p className="mt-6 text-sm text-muted-foreground" aria-live="polite">
        {results.length} {results.length === 1 ? "event" : "events"} found
      </p>

      {results.length === 0 ? (
        <div className="mt-4 rounded-xl border-2 border-dashed border-border p-12 text-center">
          <p className="font-display text-xl font-bold">No events match your search</p>
          <p className="mt-1 text-muted-foreground">Try a different word or clear the filters.</p>
        </div>
      ) : (
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              seatsLeft={seatsLeft(state, event)}
              past={isPast(event, now)}
              registered={!!user && isRegistered(state, user.id, event.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
