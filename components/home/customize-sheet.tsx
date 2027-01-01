"use client";

import { useState, useTransition } from "react";
import { ChevronDown, ChevronUp, Eye, EyeOff, SlidersHorizontal } from "lucide-react";
import { saveHomeLayout } from "@/app/home-actions";
import { SampleDataControls } from "@/components/home/sample-data-controls";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { widgetLabel, type HomeLayout, type WidgetId } from "@/lib/home-layout";
import { cn } from "@/lib/utils";

const iconButton =
  "flex size-11 items-center justify-center rounded-full border border-input outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-40";

export function CustomizeSheet({ initial }: { initial: HomeLayout }) {
  const [open, setOpen] = useState(false);
  const [layout, setLayout] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function update(next: HomeLayout) {
    setLayout(next);
    startTransition(async () => {
      const result = await saveHomeLayout(next.order, next.hidden);
      setError(result.ok ? null : "Could not save the layout. Try again.");
    });
  }

  function move(id: WidgetId, delta: -1 | 1) {
    const order = [...layout.order];
    const index = order.indexOf(id);
    const target = index + delta;
    if (target < 0 || target >= order.length) return;
    [order[index], order[target]] = [order[target], order[index]];
    update({ ...layout, order });
  }

  function toggle(id: WidgetId) {
    const hidden = layout.hidden.includes(id)
      ? layout.hidden.filter((h) => h !== id)
      : [...layout.hidden, id];
    update({ ...layout, hidden });
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="h-12 rounded-full px-5"
        onClick={() => setOpen(true)}
      >
        <SlidersHorizontal data-icon="inline-start" />
        Customize
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-full gap-0 overflow-y-auto p-0 sm:max-w-md">
          <div className="flex flex-col gap-1 p-6 pb-4">
            <SheetTitle className="font-heading text-2xl font-semibold">Customize Home</SheetTitle>
            <SheetDescription>Show, hide and reorder widgets. Saved to your account.</SheetDescription>
          </div>

          <ol className="flex flex-col gap-2 px-6">
            {layout.order.map((id, index) => {
              const hidden = layout.hidden.includes(id);
              const label = widgetLabel(id);
              return (
                <li
                  key={id}
                  className="flex items-center gap-2 rounded-2xl border border-border bg-card p-2 pl-4"
                >
                  <span className={cn("min-w-0 flex-1 truncate font-medium", hidden && "text-muted-foreground")}>
                    {label}
                  </span>
                  <button
                    type="button"
                    className={iconButton}
                    aria-label={`Move ${label} up`}
                    disabled={index === 0}
                    onClick={() => move(id, -1)}
                  >
                    <ChevronUp className="size-5" />
                  </button>
                  <button
                    type="button"
                    className={iconButton}
                    aria-label={`Move ${label} down`}
                    disabled={index === layout.order.length - 1}
                    onClick={() => move(id, 1)}
                  >
                    <ChevronDown className="size-5" />
                  </button>
                  <button
                    type="button"
                    className={iconButton}
                    aria-label={`${hidden ? "Show" : "Hide"} ${label}`}
                    aria-pressed={!hidden}
                    onClick={() => toggle(id)}
                  >
                    {hidden ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                  </button>
                </li>
              );
            })}
          </ol>
          {error ? (
            <p role="alert" className="px-6 pt-3 text-sm text-destructive">
              {error}
            </p>
          ) : null}

          <div className="mt-6 flex flex-col gap-3 border-t border-border p-6">
            <h3 className="font-heading text-lg font-semibold">Sample data</h3>
            <p className="text-sm text-muted-foreground">
              Fill the dashboard with example events, habits, routines and goals. Removing it deletes only
              the sample records, never your own.
            </p>
            <SampleDataControls />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
