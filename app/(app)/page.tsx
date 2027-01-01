import { CalendarDays } from "lucide-react";
import { CalendarPanel } from "@/components/home/calendar-panel";
import { GlanceTiles, TodayLists } from "@/components/home/glance-and-lists";
import { TimelinePanel } from "@/components/home/timeline-panel";
import {
  dayOfYear,
  formatLongDate,
  hourInTz,
  isoDateInTz,
  parseDate,
  parseMonth,
  safeTz,
} from "@/lib/dates";
import { loadHomeData } from "@/lib/home-data";
import { requireSession } from "@/lib/session";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ m?: string; d?: string }>;
}) {
  const { supabase, user, profile, prefs } = await requireSession();
  const params = await searchParams;

  const tz = safeTz(profile.timezone);
  const now = new Date();
  const today = isoDateInTz(now, tz);
  const selected = parseDate(params.d) ?? today;
  const month = parseMonth(params.m) ?? selected.slice(0, 7);
  const year = prefs.default_year ?? Number(today.slice(0, 4));

  const data = await loadHomeData({ supabase, userId: user.id, tz, today, selected, month, year });

  const hour = hourInTz(now, tz);
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const name = profile.display_name?.split(" ")[0];
  const { day, total } = dayOfYear(today);

  return (
    <div className="mx-auto flex max-w-[88rem] flex-col gap-6">
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <p className="flex h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm">
            <CalendarDays className="size-4" aria-hidden="true" />
            {formatLongDate(today)}
          </p>
          <p className="flex h-10 items-center rounded-full bg-muted px-4 text-sm text-muted-foreground">
            Day {day} of {total}
          </p>
        </div>
        <h1 className="font-heading text-4xl font-semibold text-balance md:text-5xl">
          {greeting}
          {name ? (
            <>
              , <span className="text-primary">{name}</span>
            </>
          ) : null}
        </h1>
      </header>

      {data.failed ? (
        <p role="alert" className="rounded-2xl bg-pink p-4 text-sm">
          Some data could not be loaded. Numbers below may be incomplete.
        </p>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="flex min-w-0 flex-col gap-4">
          <GlanceTiles data={data} tz={tz} year={year} nowMs={now.getTime()} />
          <TodayLists data={data} year={year} />
        </div>
        <aside className="grid content-start gap-4 md:grid-cols-2 xl:grid-cols-1">
          <CalendarPanel
            month={month}
            today={today}
            selected={selected}
            weekStart={prefs.week_starts_on}
            eventDays={data.eventDays}
          />
          <TimelinePanel
            date={selected}
            isToday={selected === today}
            events={data.selectedEvents}
            tz={tz}
          />
        </aside>
      </div>
    </div>
  );
}
