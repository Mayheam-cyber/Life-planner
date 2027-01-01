import { Check } from "lucide-react";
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

function Panel({
  title,
  className,
  empty,
  children,
  hasItems,
}: {
  title: string;
  className: string;
  empty: string;
  children: React.ReactNode;
  hasItems: boolean;
}) {
  return (
    <section className={cn("flex flex-col gap-3 rounded-[2rem] p-5", className)}>
      <h2 className="font-heading text-xl font-semibold">{title}</h2>
      {hasItems ? (
        <ul className="flex flex-col gap-2">{children}</ul>
      ) : (
        <p className="rounded-2xl bg-card/70 p-4 text-sm text-muted-foreground">{empty}</p>
      )}
    </section>
  );
}

function CheckRow({ name, done }: { name: string; done: boolean }) {
  return (
    <li className="flex min-h-14 items-center gap-3 rounded-2xl bg-card px-4">
      <span
        aria-hidden="true"
        className={cn(
          "flex size-6 shrink-0 items-center justify-center rounded-full border border-input",
          done && "border-primary bg-primary text-primary-foreground",
        )}
      >
        {done ? <Check className="size-4" /> : null}
      </span>
      <span className={cn("truncate", done && "text-muted-foreground line-through")}>{name}</span>
      <span className="sr-only">{done ? "Done" : "Not done"}</span>
    </li>
  );
}

export function TodayLists({ data, year }: { data: HomeData; year: number }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Panel
        title="Today's habits"
        className="bg-lavender"
        hasItems={data.habits.length > 0}
        empty="No habits yet. Habit tracking arrives in a later update."
      >
        {data.habits.map((h) => (
          <CheckRow key={h.id} name={h.name} done={h.done} />
        ))}
      </Panel>
      <Panel
        title="Today's routine"
        className="bg-peach"
        hasItems={data.routine.length > 0}
        empty="No routine items scheduled for today."
      >
        {data.routine.map((r) => (
          <CheckRow key={r.id} name={r.name} done={r.done} />
        ))}
      </Panel>
      <div className="md:col-span-2">
        <Panel
          title={`Goals for ${year}`}
          className="bg-mint"
          hasItems={data.goals.length > 0}
          empty={`No goals set for ${year} yet.`}
        >
          {data.goals.map((g) => (
            <li key={g.id} className="flex min-h-14 items-center gap-3 rounded-2xl bg-card px-4">
              <span className={cn("min-w-0 flex-1 truncate", g.status === "done" && "text-muted-foreground line-through")}>
                {g.title}
              </span>
              <span className="text-sm text-muted-foreground">{g.progress}%</span>
            </li>
          ))}
        </Panel>
      </div>
    </div>
  );
}
