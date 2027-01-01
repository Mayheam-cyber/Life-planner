import { formatTime } from "@/lib/dates";
import type { HomeData } from "@/lib/home-data";
import { cn } from "@/lib/utils";

function Tile({
  label,
  value,
  note,
  className,
}: {
  label: string;
  value: string;
  note: string;
  className: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1 rounded-3xl border border-border p-5", className)}>
      <h3 className="font-sans text-xs font-medium tracking-widest uppercase">{label}</h3>
      <p className="font-heading text-4xl font-semibold">{value}</p>
      <p className="truncate text-sm text-muted-foreground">{note}</p>
    </div>
  );
}

export function GlanceTiles({
  data,
  tz,
  year,
  nowMs,
}: {
  data: HomeData;
  tz: string;
  year: number;
  nowMs: number;
}) {
  const next = data.todayEvents.find((e) => new Date(e.starts_at).getTime() >= nowMs);
  const habitsDone = data.habits.filter((h) => h.done).length;
  const routineDone = data.routine.filter((r) => r.done).length;
  const activeGoals = data.goals.filter((g) => g.status === "active").length;
  const doneGoals = data.goals.filter((g) => g.status === "done").length;

  return (
    <section aria-label="At a glance" className="flex flex-col gap-3 rounded-[2rem] bg-card p-5">
      <h2 className="text-xs font-medium tracking-widest text-muted-foreground uppercase">At a glance</h2>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Tile
          className="bg-peach"
          label="On today"
          value={String(data.todayEvents.length)}
          note={next ? `Next: ${formatTime(next.starts_at, tz)} ${next.title}` : "Nothing coming up"}
        />
        <Tile
          className="bg-lavender"
          label="Habits"
          value={data.habits.length ? `${habitsDone}/${data.habits.length}` : "0"}
          note={data.habits.length ? "Done today" : "None yet"}
        />
        <Tile
          className="bg-mint"
          label="Routine"
          value={data.routine.length ? `${routineDone}/${data.routine.length}` : "0"}
          note={data.routine.length ? "Done today" : "None scheduled"}
        />
        <Tile
          className="bg-pink"
          label={`Goals ${year}`}
          value={String(activeGoals)}
          note={`Active · ${doneGoals} done`}
        />
      </div>
    </section>
  );
}
