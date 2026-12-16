import { Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { Clock, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { eventStart, type CampusEvent } from "@/lib/campus-logic";

export function EventCard({
  event,
  seatsLeft,
  past,
  registered,
}: {
  event: CampusEvent;
  seatsLeft: number;
  past: boolean;
  registered?: boolean;
}) {
  const start = eventStart(event);
  return (
    <Link
      to="/events/$eventId"
      params={{ eventId: event.id }}
      className="group flex h-full flex-col rounded-xl border-2 border-ink bg-card transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-poster focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
    >
      <div className="flex items-stretch border-b-2 border-ink">
        <div className="flex w-20 shrink-0 flex-col items-center justify-center rounded-tl-[calc(var(--radius)-2px)] bg-highlight py-3 text-highlight-foreground">
          <span className="text-xs font-semibold uppercase tracking-widest">{format(start, "MMM")}</span>
          <span className="font-display text-3xl font-extrabold leading-none">{format(start, "d")}</span>
          <span className="text-xs">{format(start, "yyyy")}</span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 px-4 py-3">
          <div className="flex flex-wrap gap-1.5">
            <Badge variant="secondary">{event.category}</Badge>
            {registered && <Badge>Registered</Badge>}
          </div>
          <h3 className="text-lg font-bold leading-snug group-hover:text-primary">{event.title}</h3>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4 text-sm">
        <p className="line-clamp-2 text-muted-foreground">{event.description}</p>
        <div className="mt-auto space-y-1.5">
          <p className="flex items-center gap-2">
            <Clock className="size-4 shrink-0 text-primary" />
            {format(start, "EEE, h:mm a")}
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="size-4 shrink-0 text-primary" />
            <span className="truncate">{event.venue}</span>
          </p>
        </div>
        <p className="border-t border-border pt-3 font-medium">
          {past ? (
            <span className="text-muted-foreground">Event ended</span>
          ) : seatsLeft === 0 ? (
            <span className="text-destructive">Full</span>
          ) : (
            <span>
              {seatsLeft} of {event.capacity} seats left
            </span>
          )}
        </p>
      </div>
    </Link>
  );
}
