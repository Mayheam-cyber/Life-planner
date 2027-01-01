import Link from "next/link";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { addMonths, formatMonth } from "@/lib/dates";
import { cn } from "@/lib/utils";

const WEEKDAYS = [
  { short: "S", long: "Sunday" },
  { short: "M", long: "Monday" },
  { short: "T", long: "Tuesday" },
  { short: "W", long: "Wednesday" },
  { short: "T", long: "Thursday" },
  { short: "F", long: "Friday" },
  { short: "S", long: "Saturday" },
];

interface CalendarPanelProps {
  month: string;
  today: string;
  selected: string;
  weekStart: number;
  eventDays: Set<string>;
}

const navClass =
  "flex size-11 items-center justify-center rounded-full text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50";

export function CalendarPanel({ month, today, selected, weekStart, eventDays }: CalendarPanelProps) {
  const [year, monthIndex] = month.split("-").map(Number);
  const firstWeekday = new Date(Date.UTC(year, monthIndex - 1, 1)).getUTCDay();
  const leading = (firstWeekday - weekStart + 7) % 7;
  const daysInMonth = new Date(Date.UTC(year, monthIndex, 0)).getUTCDate();
  const headers = Array.from({ length: 7 }, (_, i) => WEEKDAYS[(weekStart + i) % 7]);
  const cells = [
    ...Array.from({ length: leading }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  const href = (m: string, d?: string) => `/?m=${m}${d ? `&d=${d}` : `&d=${selected}`}`;
  const todayMonth = today.slice(0, 7);

  return (
    <section aria-label="Calendar" className="flex flex-col gap-3 rounded-[2rem] bg-card p-4">
      <div className="flex items-center justify-between">
        <Link href={href(addMonths(month, -12))} className={navClass} aria-label="Previous year">
          <ChevronsLeft className="size-5" />
        </Link>
        <Link href={href(addMonths(month, -1))} className={navClass} aria-label="Previous month">
          <ChevronLeft className="size-5" />
        </Link>
        <h2 className="min-w-0 flex-1 text-center font-heading text-base font-semibold">
          {formatMonth(month)}
        </h2>
        <Link href={href(addMonths(month, 1))} className={navClass} aria-label="Next month">
          <ChevronRight className="size-5" />
        </Link>
        <Link href={href(addMonths(month, 12))} className={navClass} aria-label="Next year">
          <ChevronsRight className="size-5" />
        </Link>
      </div>

      <div className="grid grid-cols-7 text-center text-xs text-muted-foreground">
        {headers.map((d, i) => (
          <abbr key={i} title={d.long} className="py-1 no-underline">
            {d.short}
          </abbr>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-y-1">
        {cells.map((day, i) => {
          if (day === null) return <span key={`b${i}`} />;
          const date = `${month}-${String(day).padStart(2, "0")}`;
          const isToday = date === today;
          const isSelected = date === selected;
          return (
            <Link
              key={date}
              href={href(month, date)}
              aria-label={`${day} ${formatMonth(month)}${eventDays.has(date) ? ", has events" : ""}`}
              aria-current={isToday ? "date" : undefined}
              className={cn(
                "relative mx-auto flex size-11 items-center justify-center rounded-full text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
                isSelected
                  ? "bg-primary font-semibold text-primary-foreground"
                  : "hover:bg-muted",
                isToday && !isSelected && "font-semibold ring-2 ring-primary",
              )}
            >
              {day}
              {eventDays.has(date) ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute bottom-1.5 size-1 rounded-full",
                    isSelected ? "bg-primary-foreground" : "bg-primary",
                  )}
                />
              ) : null}
            </Link>
          );
        })}
      </div>

      {month !== todayMonth || selected !== today ? (
        <Link
          href={`/?m=${todayMonth}&d=${today}`}
          className="flex h-11 items-center justify-center rounded-full bg-muted text-sm font-medium outline-none transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Back to today
        </Link>
      ) : null}
    </section>
  );
}
