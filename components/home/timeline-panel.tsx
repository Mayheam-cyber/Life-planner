import { formatLongDate, formatTime } from "@/lib/dates";
import type { PlannerEvent } from "@/lib/home-data";
import { cn } from "@/lib/utils";

const COLOR: Record<PlannerEvent["color"], string> = {
  pink: "bg-pink",
  peach: "bg-peach",
  lavender: "bg-lavender",
  mint: "bg-mint",
};

export function TimelinePanel({
  date,
  isToday,
  events,
  tz,
}: {
  date: string;
  isToday: boolean;
  events: PlannerEvent[];
  tz: string;
}) {
  return (
    <section aria-label="Timeline" className="flex flex-col gap-4 rounded-[2rem] bg-lavender p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-heading text-xl font-semibold">{formatLongDate(date)}</h2>
        {isToday ? (
          <span className="rounded-full bg-card px-3 py-1 text-xs font-medium tracking-wide uppercase">
            Today
          </span>
        ) : null}
      </div>

      {events.length === 0 ? (
        <p className="rounded-2xl bg-card/70 p-4 text-sm text-muted-foreground">
          Nothing scheduled for this day.
        </p>
      ) : (
        <ol className="flex flex-col gap-2">
          {events.map((event) => (
            <li key={event.id} className="flex gap-3">
              <span className="w-16 shrink-0 pt-4 text-xs text-muted-foreground">
                {event.all_day ? "All day" : formatTime(event.starts_at, tz)}
              </span>
              <div className={cn("flex min-w-0 flex-1 flex-col gap-0.5 rounded-2xl bg-card p-4")}>
                <span className="flex items-center gap-2 font-medium">
                  <span
                    aria-hidden="true"
                    className={cn("size-3 shrink-0 rounded-full border border-border", COLOR[event.color])}
                  />
                  <span className="truncate">{event.title}</span>
                </span>
                <span className="truncate text-sm text-muted-foreground">
                  {[
                    event.all_day
                      ? null
                      : event.ends_at
                        ? `${formatTime(event.starts_at, tz)} to ${formatTime(event.ends_at, tz)}`
                        : null,
                    event.location,
                  ]
                    .filter(Boolean)
                    .join(" · ") || "\u00a0"}
                </span>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
