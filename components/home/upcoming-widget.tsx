import { addDays, formatLongDate, formatTime, isoDateInTz } from "@/lib/dates";
import type { PlannerEvent } from "@/lib/home-data";
import { EmptyNote, WidgetCard } from "@/components/home/widget-card";
import { cn } from "@/lib/utils";

const DOT: Record<PlannerEvent["color"], string> = {
  pink: "bg-pink",
  peach: "bg-peach",
  lavender: "bg-lavender",
  mint: "bg-mint",
};

export function UpcomingWidget({
  events,
  tz,
  today,
}: {
  events: PlannerEvent[];
  tz: string;
  today: string;
}) {
  const label = (iso: string) => {
    const date = isoDateInTz(new Date(iso), tz);
    if (date === today) return "Today";
    if (date === addDays(today, 1)) return "Tomorrow";
    return formatLongDate(date);
  };

  return (
    <WidgetCard title="Upcoming events" className="bg-peach">
      {events.length === 0 ? (
        <EmptyNote>Nothing coming up. Add an event with Quick add.</EmptyNote>
      ) : (
        <ul className="flex flex-col gap-2">
          {events.map((event) => (
            <li key={event.id} className="flex items-center gap-3 rounded-2xl bg-card px-4 py-3">
              <span
                aria-hidden="true"
                className={cn("size-3 shrink-0 rounded-full border border-border", DOT[event.color])}
              />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-medium">{event.title}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {label(event.starts_at)} ·{" "}
                  {event.all_day ? "All day" : formatTime(event.starts_at, tz)}
                  {event.location ? ` · ${event.location}` : ""}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </WidgetCard>
  );
}
