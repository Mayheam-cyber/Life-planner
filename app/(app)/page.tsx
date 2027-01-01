import { CalendarDays } from "lucide-react";
import { setHabitDone, setRoutineDone } from "@/app/home-actions";
import { CalendarPanel } from "@/components/home/calendar-panel";
import { ChecklistWidget } from "@/components/home/checklist-widget";
import { CustomizeSheet } from "@/components/home/customize-sheet";
import { GlanceTiles } from "@/components/home/glance-tiles";
import { GoalsWidget } from "@/components/home/goals-widget";
import { QuickAdd } from "@/components/home/quick-add";
import { SampleDataControls } from "@/components/home/sample-data-controls";
import { TimelinePanel } from "@/components/home/timeline-panel";
import { UpcomingWidget } from "@/components/home/upcoming-widget";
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
import { normalizeLayout, type WidgetId } from "@/lib/home-layout";
import { requireSession } from "@/lib/session";

const ROUTINE_LABEL = {
  morning: "Morning",
  evening: "Evening",
  weekly_reset: "Weekly reset",
  custom: "Routine",
} as const;

const SPAN: Record<WidgetId, string> = {
  greeting: "col-span-full",
  glance: "col-span-full",
  upcoming: "",
  calendar: "",
  quickadd: "",
  habits: "",
  routine: "",
  goals: "",
};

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

  const data = await loadHomeData({
    supabase,
    userId: user.id,
    tz,
    today,
    selected,
    month,
    year,
    nowIso: now.toISOString(),
  });
  const layout = normalizeLayout(prefs.home_layout);

  const hour = hourInTz(now, tz);
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const name = profile.display_name?.split(" ")[0];
  const { day, total } = dayOfYear(today);

  const widgets: Record<WidgetId, React.ReactNode> = {
    greeting: (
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
    ),
    glance: <GlanceTiles data={data} tz={tz} year={year} nowMs={now.getTime()} />,
    upcoming: <UpcomingWidget events={data.upcoming} tz={tz} today={today} />,
    calendar: (
      <div className="flex flex-col gap-4">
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
      </div>
    ),
    quickadd: <QuickAdd today={today} year={year} />,
    habits: (
      <ChecklistWidget
        title="Today's habits"
        className="bg-lavender"
        items={data.habits}
        emptyText="No habits yet. Add one with Quick add."
        toggle={setHabitDone}
      />
    ),
    routine: (
      <ChecklistWidget
        title="Today's routine"
        className="bg-pink"
        items={data.routine.map((r) => ({ ...r, note: ROUTINE_LABEL[r.kind] }))}
        emptyText="No routine items for today. Add one with Quick add."
        toggle={setRoutineDone}
      />
    ),
    goals: <GoalsWidget goals={data.goals} year={year} />,
  };

  const visible = layout.order.filter((id) => !layout.hidden.includes(id));

  return (
    <div className="mx-auto flex max-w-[88rem] flex-col gap-6">
      <div className="flex justify-end">
        <CustomizeSheet initial={layout} />
      </div>

      {data.failed ? (
        <p role="alert" className="rounded-2xl bg-pink p-4 text-sm">
          Some data could not be loaded. Numbers below may be incomplete.
        </p>
      ) : null}

      {data.isEmpty ? (
        <section className="flex flex-col gap-3 rounded-[2rem] bg-lavender p-5">
          <h2 className="font-heading text-xl font-semibold">Nothing here yet</h2>
          <p className="max-w-xl text-sm text-pretty">
            Add your first event, habit, goal or routine item with Quick add, or fill the dashboard with
            sample data to see how it looks. Sample data can be removed at any time.
          </p>
          <SampleDataControls show="load" />
        </section>
      ) : null}

      {visible.length === 0 ? (
        <p className="rounded-2xl bg-muted p-4 text-sm text-muted-foreground">
          All widgets are hidden. Use Customize to show them again.
        </p>
      ) : (
        <div className="grid grid-flow-dense items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((id) => (
            <div key={id} className={SPAN[id]}>
              {widgets[id]}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
