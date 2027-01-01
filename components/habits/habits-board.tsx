"use client";

import { useOptimistic, useState, useTransition } from "react";
import { Check } from "lucide-react";
import { archiveHabit, setHabitLog } from "@/app/habit-actions";
import { Button } from "@/components/ui/button";
import { currentStreak, STREAK_WINDOW_DAYS } from "@/lib/habit-stats";
import { cn } from "@/lib/utils";

export interface BoardHabit {
  id: string;
  name: string;
  color: "pink" | "peach" | "lavender" | "mint";
  target: number;
  doneDates: string[];
}

const SURFACE: Record<BoardHabit["color"], string> = {
  pink: "bg-pink",
  peach: "bg-peach",
  lavender: "bg-lavender",
  mint: "bg-mint",
};

const weekdayFormat = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: "short" });
const longFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  weekday: "long",
  day: "numeric",
  month: "long",
});

interface Change {
  id: string;
  date: string;
  done: boolean;
}

export function HabitsBoard({
  habits,
  days,
  today,
}: {
  habits: BoardHabit[];
  days: string[];
  today: string;
}) {
  const [items, applyChange] = useOptimistic(habits, (state, change: Change) =>
    state.map((habit) => {
      if (habit.id !== change.id) return habit;
      const rest = habit.doneDates.filter((d) => d !== change.date);
      return { ...habit, doneDates: change.done ? [...rest, change.date] : rest };
    }),
  );
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function toggle(habit: BoardHabit, date: string) {
    const done = !habit.doneDates.includes(date);
    startTransition(async () => {
      applyChange({ id: habit.id, date, done });
      const result = await setHabitLog(habit.id, date, done);
      setError(result.ok ? null : (result.message ?? "Could not save that change. Try again."));
    });
  }

  function archive(habit: BoardHabit) {
    setConfirming(null);
    startTransition(async () => {
      const result = await archiveHabit(habit.id);
      setError(result.ok ? null : (result.message ?? "Could not archive that habit."));
    });
  }

  if (items.length === 0) {
    return (
      <p className="rounded-[2rem] bg-muted p-6 text-muted-foreground">
        No habits yet. Add your first one above.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {error ? (
        <p role="alert" className="rounded-2xl bg-pink p-4 text-sm">
          {error}
        </p>
      ) : null}

      <ul className="grid gap-4 lg:grid-cols-2">
        {items.map((habit) => {
          const done = new Set(habit.doneDates);
          const weekCount = days.filter((d) => done.has(d)).length;
          const streak = currentStreak(done, today);
          const progress = Math.min(100, Math.round((weekCount / habit.target) * 100));

          return (
            <li key={habit.id} className={cn("flex flex-col gap-4 rounded-[2rem] p-5", SURFACE[habit.color])}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <h2 className="truncate font-heading text-xl font-semibold">{habit.name}</h2>
                  <p className="text-sm text-muted-foreground">
                    {streak === 0
                      ? "No streak yet"
                      : `${streak > STREAK_WINDOW_DAYS ? `${STREAK_WINDOW_DAYS}+` : streak} day streak`}
                    {` · goal ${habit.target} a week`}
                  </p>
                </div>
                {confirming === habit.id ? (
                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      type="button"
                      variant="destructive"
                      className="h-11 rounded-full px-4"
                      onClick={() => archive(habit)}
                    >
                      Archive
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="h-11 rounded-full px-4"
                      onClick={() => setConfirming(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    className="h-11 shrink-0 rounded-full bg-card/70 px-4"
                    aria-label={`Archive ${habit.name}`}
                    onClick={() => setConfirming(habit.id)}
                  >
                    Archive
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {days.map((date) => {
                  const isDone = done.has(date);
                  const future = date > today;
                  return (
                    <div key={date} className="flex flex-col items-center gap-1">
                      <span className="text-xs text-muted-foreground">
                        {weekdayFormat.format(new Date(`${date}T00:00:00Z`)).slice(0, 3)}
                      </span>
                      <button
                        type="button"
                        aria-pressed={isDone}
                        disabled={future}
                        aria-label={`${habit.name}, ${longFormat.format(new Date(`${date}T00:00:00Z`))}`}
                        onClick={() => toggle(habit, date)}
                        className={cn(
                          "flex size-11 items-center justify-center rounded-full border text-sm font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-40",
                          isDone
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-input bg-card hover:bg-card/70",
                          date === today && !isDone && "ring-2 ring-primary",
                        )}
                      >
                        {isDone ? <Check className="size-5" aria-hidden="true" /> : Number(date.slice(8))}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center gap-3">
                <div
                  role="progressbar"
                  aria-label={`${habit.name} weekly progress`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progress}
                  className="h-2 flex-1 overflow-hidden rounded-full bg-card"
                >
                  <div className="h-full rounded-full bg-primary" style={{ width: `${progress}%` }} />
                </div>
                <span className="shrink-0 text-sm">
                  {weekCount} of {habit.target} this week
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
