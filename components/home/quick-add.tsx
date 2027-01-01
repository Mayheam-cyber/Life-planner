"use client";

import { useActionState, useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { quickAdd, type ActionState } from "@/app/home-actions";
import { WidgetCard } from "@/components/home/widget-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const KINDS = [
  { id: "event", label: "Event" },
  { id: "habit", label: "Habit" },
  { id: "goal", label: "Goal" },
  { id: "routine", label: "Routine item" },
] as const;

type Kind = (typeof KINDS)[number]["id"];

const labelClass = "text-sm font-medium";
const inputClass = "h-12 rounded-full px-5 text-base";
const selectClass =
  "h-12 w-full rounded-full border border-input bg-transparent px-4 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function QuickAdd({ today, year }: { today: string; year: number }) {
  const [kind, setKind] = useState<Kind>("event");
  const [state, action, pending] = useActionState<ActionState, FormData>(quickAdd, {
    status: "idle",
    nonce: 0,
  });

  return (
    <WidgetCard title="Quick add" className="bg-card">
      <form action={action} className="flex flex-col gap-4">
        <input type="hidden" name="kind" value={kind} />
        <div role="radiogroup" aria-label="What to add" className="flex flex-wrap gap-2">
          {KINDS.map((k) => (
            <button
              key={k.id}
              type="button"
              role="radio"
              aria-checked={kind === k.id}
              onClick={() => setKind(k.id)}
              className={cn(
                "h-11 rounded-full border border-input px-4 text-sm font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
                kind === k.id ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted",
              )}
            >
              {k.label}
            </button>
          ))}
        </div>

        <div key={`${kind}-${state.nonce}`} className="flex flex-col gap-3">
          {kind === "event" ? (
            <>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="qa-title" className={labelClass}>Title</label>
                <Input id="qa-title" name="title" required maxLength={200} className={inputClass} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="qa-date" className={labelClass}>Date</label>
                  <Input id="qa-date" name="date" type="date" required defaultValue={today} className={inputClass} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="qa-time" className={labelClass}>Time (optional)</label>
                  <Input id="qa-time" name="time" type="time" className={inputClass} />
                </div>
              </div>
            </>
          ) : null}

          {kind === "habit" ? (
            <>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="qa-habit" className={labelClass}>Habit</label>
                <Input id="qa-habit" name="name" required maxLength={120} className={inputClass} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="qa-target" className={labelClass}>Days per week</label>
                <select id="qa-target" name="target" defaultValue="7" className={selectClass}>
                  {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>
            </>
          ) : null}

          {kind === "goal" ? (
            <>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="qa-goal" className={labelClass}>Goal</label>
                <Input id="qa-goal" name="title" required maxLength={200} className={inputClass} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="qa-year" className={labelClass}>Year</label>
                <Input
                  id="qa-year"
                  name="year"
                  type="number"
                  inputMode="numeric"
                  min={1900}
                  max={2200}
                  required
                  defaultValue={year}
                  className={inputClass}
                />
              </div>
            </>
          ) : null}

          {kind === "routine" ? (
            <>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="qa-routine" className={labelClass}>Routine item</label>
                <Input id="qa-routine" name="name" required maxLength={160} className={inputClass} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="qa-routine-type" className={labelClass}>Routine</label>
                <select id="qa-routine-type" name="routine" defaultValue="morning" className={selectClass}>
                  <option value="morning">Morning</option>
                  <option value="evening">Evening</option>
                  <option value="weekly_reset">Weekly reset</option>
                  <option value="custom">Other</option>
                </select>
              </div>
            </>
          ) : null}
        </div>

        <div className="flex items-center gap-3">
          <Button type="submit" className="h-12 rounded-full px-6" disabled={pending}>
            {pending ? <Loader2 className="animate-spin" data-icon="inline-start" /> : <Plus data-icon="inline-start" />}
            Add
          </Button>
          {state.message ? (
            <p
              role={state.status === "error" ? "alert" : "status"}
              className={cn("text-sm", state.status === "error" ? "text-destructive" : "text-muted-foreground")}
            >
              {state.message}
            </p>
          ) : null}
        </div>
      </form>
    </WidgetCard>
  );
}
