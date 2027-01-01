"use client";

import { useOptimistic, useState, useTransition } from "react";
import { Check } from "lucide-react";
import { EmptyNote, WidgetCard } from "@/components/home/widget-card";
import { cn } from "@/lib/utils";

interface ChecklistItem {
  id: string;
  name: string;
  done: boolean;
  note?: string;
}

interface ChecklistWidgetProps {
  title: string;
  className: string;
  items: ChecklistItem[];
  emptyText: string;
  toggle: (id: string, done: boolean) => Promise<{ ok: boolean }>;
}

export function ChecklistWidget({ title, className, items, emptyText, toggle }: ChecklistWidgetProps) {
  const [optimisticItems, setOptimistic] = useOptimistic(
    items,
    (state, change: { id: string; done: boolean }) =>
      state.map((item) => (item.id === change.id ? { ...item, done: change.done } : item)),
  );
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function onToggle(item: ChecklistItem) {
    const done = !item.done;
    startTransition(async () => {
      setOptimistic({ id: item.id, done });
      const result = await toggle(item.id, done);
      setError(result.ok ? null : "Could not save that change. Try again.");
    });
  }

  const doneCount = optimisticItems.filter((i) => i.done).length;

  return (
    <WidgetCard
      title={title}
      className={className}
      badge={optimisticItems.length ? `${doneCount}/${optimisticItems.length}` : undefined}
    >
      {optimisticItems.length === 0 ? (
        <EmptyNote>{emptyText}</EmptyNote>
      ) : (
        <ul className="flex flex-col gap-2">
          {optimisticItems.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={item.done}
                onClick={() => onToggle(item)}
                className="flex min-h-14 w-full items-center gap-3 rounded-2xl bg-card px-4 text-left outline-none transition-colors hover:bg-card/80 focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full border border-input",
                    item.done && "border-primary bg-primary text-primary-foreground",
                  )}
                >
                  {item.done ? <Check className="size-4" /> : null}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className={cn("truncate", item.done && "text-muted-foreground line-through")}>
                    {item.name}
                  </span>
                  {item.note ? (
                    <span className="truncate text-xs text-muted-foreground">{item.note}</span>
                  ) : null}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </WidgetCard>
  );
}
