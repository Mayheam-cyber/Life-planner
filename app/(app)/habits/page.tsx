import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AddHabitForm } from "@/components/habits/add-habit-form";
import { HabitsBoard, type BoardHabit } from "@/components/habits/habits-board";
import { addDays, isoDateInTz, parseDate, safeTz } from "@/lib/dates";
import { currentStreak, STREAK_WINDOW_DAYS, weekDays } from "@/lib/habit-stats";
import { requireSession } from "@/lib/session";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Habits · 2027 Tracker" };

const rangeFormat = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "short" });
const navClass =
  "flex size-12 items-center justify-center rounded-full border border-input bg-card outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50";

export default async function HabitsPage({
  searchParams,
}: {
  searchParams: Promise<{ w?: string }>;
}) {
  const { supabase, user, profile, prefs } = await requireSession();
  const params = await searchParams;

  const today = isoDateInTz(new Date(), safeTz(profile.timezone));
  const anchor = parseDate(params.w) ?? today;
  const days = weekDays(anchor > today ? today : anchor, prefs.week_starts_on);
  const isCurrentWeek = days.includes(today);
  const from = [days[0], addDays(today, -STREAK_WINDOW_DAYS)].sort()[0];

  const [habitsRes, logsRes] = await Promise.all([
    supabase
      .from("habits")
      .select("id, name, color, target_per_week")
      .eq("user_id", user.id)
      .is("archived_at", null)
      .order("sort_order")
      .order("created_at"),
    supabase
      .from("habit_logs")
      .select("habit_id, log_date")
      .eq("user_id", user.id)
      .gte("log_date", from)
      .lte("log_date", today),
  ]);

  const datesByHabit = new Map<string, string[]>();
  for (const log of logsRes.data ?? []) {
    const list = datesByHabit.get(log.habit_id as string) ?? [];
    list.push(log.log_date as string);
    datesByHabit.set(log.habit_id as string, list);
  }

  const habits: BoardHabit[] = (habitsRes.data ?? []).map((h) => ({
    id: h.id as string,
    name: h.name as string,
    color: h.color as BoardHabit["color"],
    target: h.target_per_week as number,
    doneDates: datesByHabit.get(h.id as string) ?? [],
  }));

  const doneToday = habits.filter((h) => h.doneDates.includes(today)).length;
  const bestStreak = habits.reduce(
    (best, h) => Math.max(best, currentStreak(new Set(h.doneDates), today)),
    0,
  );
  const failed = Boolean(habitsRes.error || logsRes.error);

  const prev = addDays(days[0], -1);
  const next = addDays(days[6], 1);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-heading text-4xl font-semibold text-balance">Habits</h1>
        <p className="text-pretty text-muted-foreground">
          Tick off each day. Streaks count consecutive days up to today.
        </p>
      </header>

      {failed ? (
        <p role="alert" className="rounded-2xl bg-pink p-4 text-sm">
          Some habit data could not be loaded. What you see may be incomplete.
        </p>
      ) : null}

      <AddHabitForm />

      <section aria-label="Summary" className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1 rounded-3xl bg-lavender p-5">
          <h2 className="font-sans text-xs font-medium tracking-widest uppercase">Done today</h2>
          <p className="font-heading text-4xl font-semibold">
            {doneToday}
            <span className="text-2xl text-muted-foreground"> / {habits.length}</span>
          </p>
        </div>
        <div className="flex flex-col gap-1 rounded-3xl bg-mint p-5">
          <h2 className="font-sans text-xs font-medium tracking-widest uppercase">Best streak</h2>
          <p className="font-heading text-4xl font-semibold">
            {bestStreak > STREAK_WINDOW_DAYS ? `${STREAK_WINDOW_DAYS}+` : bestStreak}
            <span className="text-2xl text-muted-foreground"> {bestStreak === 1 ? "day" : "days"}</span>
          </p>
        </div>
      </section>

      <div className="flex items-center justify-between gap-3">
        <Link href={`/habits?w=${prev}`} className={navClass} aria-label="Previous week">
          <ChevronLeft className="size-5" />
        </Link>
        <div className="flex flex-col items-center">
          <h2 className="font-heading text-lg font-semibold">
            {rangeFormat.format(new Date(`${days[0]}T00:00:00Z`))} to{" "}
            {rangeFormat.format(new Date(`${days[6]}T00:00:00Z`))}
          </h2>
          {isCurrentWeek ? (
            <span className="text-sm text-muted-foreground">This week</span>
          ) : (
            <Link href="/habits" className="text-sm text-primary underline-offset-4 hover:underline">
              Back to this week
            </Link>
          )}
        </div>
        {isCurrentWeek ? (
          <span className={cn(navClass, "pointer-events-none opacity-40")} aria-hidden="true">
            <ChevronRight className="size-5" />
          </span>
        ) : (
          <Link href={`/habits?w=${next}`} className={navClass} aria-label="Next week">
            <ChevronRight className="size-5" />
          </Link>
        )}
      </div>

      <HabitsBoard habits={habits} days={days} today={today} />
    </div>
  );
}
