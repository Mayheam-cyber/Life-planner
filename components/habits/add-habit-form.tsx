"use client";

import { useActionState } from "react";
import { Loader2, Plus } from "lucide-react";
import { addHabit } from "@/app/habit-actions";
import type { ActionState } from "@/app/home-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const COLORS = [
  { id: "mint", label: "Mint", swatch: "bg-mint" },
  { id: "lavender", label: "Lavender", swatch: "bg-lavender" },
  { id: "peach", label: "Peach", swatch: "bg-peach" },
  { id: "pink", label: "Pink", swatch: "bg-pink" },
] as const;

export function AddHabitForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(addHabit, {
    status: "idle",
    nonce: 0,
  });

  return (
    <form
      action={action}
      key={state.nonce}
      className="flex flex-col gap-4 rounded-[2rem] bg-card p-5 md:flex-row md:flex-wrap md:items-end"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 md:min-w-64">
        <label htmlFor="habit-name" className="text-sm font-medium">
          New habit
        </label>
        <Input
          id="habit-name"
          name="name"
          required
          maxLength={120}
          placeholder="Read for 20 minutes"
          className="h-12 rounded-full px-5 text-base"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="habit-target" className="text-sm font-medium">
          Days per week
        </label>
        <select
          id="habit-target"
          name="target"
          defaultValue="7"
          className="h-12 rounded-full border border-input bg-transparent px-4 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {[1, 2, 3, 4, 5, 6, 7].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>

      <fieldset className="flex flex-col gap-1.5">
        <legend className="text-sm font-medium">Colour</legend>
        <div className="flex h-12 items-center gap-2">
          {COLORS.map((c, i) => (
            <label key={c.id} className="relative">
              <input
                type="radio"
                name="color"
                value={c.id}
                defaultChecked={i === 0}
                className="peer sr-only"
              />
              <span className="sr-only">{c.label}</span>
              <span
                aria-hidden="true"
                className={cn(
                  "block size-11 cursor-pointer rounded-full border border-input peer-checked:ring-2 peer-checked:ring-primary peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50",
                  c.swatch,
                )}
              />
            </label>
          ))}
        </div>
      </fieldset>

      <Button type="submit" className="h-12 rounded-full px-6" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" data-icon="inline-start" /> : <Plus data-icon="inline-start" />}
        Add habit
      </Button>

      {state.message ? (
        <p
          role={state.status === "error" ? "alert" : "status"}
          className={cn(
            "w-full text-sm",
            state.status === "error" ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
