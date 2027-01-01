import type { HomeData } from "@/lib/home-data";
import { EmptyNote, WidgetCard } from "@/components/home/widget-card";
import { cn } from "@/lib/utils";

export function GoalsWidget({ goals, year }: { goals: HomeData["goals"]; year: number }) {
  const average = goals.length
    ? Math.round(goals.reduce((sum, g) => sum + g.progress, 0) / goals.length)
    : null;

  return (
    <WidgetCard
      title={`Goals for ${year}`}
      className="bg-mint"
      badge={average === null ? undefined : `${average}% overall`}
    >
      {goals.length === 0 ? (
        <EmptyNote>{`No goals for ${year} yet. Add one with Quick add.`}</EmptyNote>
      ) : (
        <ul className="flex flex-col gap-2">
          {goals.map((goal) => (
            <li key={goal.id} className="flex flex-col gap-2 rounded-2xl bg-card px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <span
                  className={cn(
                    "min-w-0 truncate font-medium",
                    goal.status === "done" && "text-muted-foreground line-through",
                  )}
                >
                  {goal.title}
                </span>
                <span className="shrink-0 text-sm text-muted-foreground">{goal.progress}%</span>
              </div>
              <div
                role="progressbar"
                aria-label={`${goal.title} progress`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={goal.progress}
                className="h-2 overflow-hidden rounded-full bg-muted"
              >
                <div className="h-full rounded-full bg-primary" style={{ width: `${goal.progress}%` }} />
              </div>
              {goal.category || goal.status !== "active" ? (
                <span className="text-xs text-muted-foreground capitalize">
                  {[goal.category, goal.status !== "active" ? goal.status : null].filter(Boolean).join(" · ")}
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </WidgetCard>
  );
}
