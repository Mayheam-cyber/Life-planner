import type { SupabaseClient } from "@supabase/supabase-js";
import { addDays, addMonths, isoDateInTz, startOfDayIso, weekdayOf } from "@/lib/dates";

export interface PlannerEvent {
  id: string;
  title: string;
  starts_at: string;
  ends_at: string | null;
  all_day: boolean;
  location: string | null;
  color: "pink" | "peach" | "lavender" | "mint";
}

export type RoutineKind = "morning" | "evening" | "weekly_reset" | "custom";

export interface HomeData {
  todayEvents: PlannerEvent[];
  selectedEvents: PlannerEvent[];
  upcoming: PlannerEvent[];
  eventDays: Set<string>;
  habits: { id: string; name: string; done: boolean }[];
  routine: { id: string; name: string; kind: RoutineKind; done: boolean }[];
  goals: { id: string; title: string; status: string; progress: number; category: string | null }[];
  isEmpty: boolean;
  failed: boolean;
}

const EVENT_COLUMNS = "id, title, starts_at, ends_at, all_day, location, color";

export async function loadHomeData(args: {
  supabase: SupabaseClient;
  userId: string;
  tz: string;
  today: string;
  selected: string;
  month: string;
  year: number;
  nowIso: string;
}): Promise<HomeData> {
  const { supabase, userId, tz, today, selected, month, year, nowIso } = args;

  const events = (date: string) =>
    supabase
      .from("events")
      .select(EVENT_COLUMNS)
      .eq("user_id", userId)
      .gte("starts_at", startOfDayIso(date, tz))
      .lt("starts_at", startOfDayIso(addDays(date, 1), tz))
      .order("starts_at");
  const count = (table: string) =>
    supabase.from(table).select("id", { count: "exact", head: true }).eq("user_id", userId);

  const monthFrom = startOfDayIso(`${month}-01`, tz);
  const monthTo = startOfDayIso(`${addMonths(month, 1)}-01`, tz);

  const [
    todayRes,
    selectedRes,
    upcomingRes,
    monthRes,
    habitsRes,
    habitLogsRes,
    routineRes,
    routineLogsRes,
    goalsRes,
    ...counts
  ] = await Promise.all([
    events(today),
    selected === today ? Promise.resolve(null) : events(selected),
    supabase
      .from("events")
      .select(EVENT_COLUMNS)
      .eq("user_id", userId)
      .gte("starts_at", nowIso)
      .order("starts_at")
      .limit(6),
    supabase
      .from("events")
      .select("starts_at")
      .eq("user_id", userId)
      .gte("starts_at", monthFrom)
      .lt("starts_at", monthTo),
    supabase
      .from("habits")
      .select("id, name")
      .eq("user_id", userId)
      .is("archived_at", null)
      .order("sort_order")
      .order("created_at"),
    supabase.from("habit_logs").select("habit_id").eq("user_id", userId).eq("log_date", today),
    supabase
      .from("routine_items")
      .select("id, name, routine")
      .eq("user_id", userId)
      .is("archived_at", null)
      .contains("days_of_week", [weekdayOf(today)])
      .order("sort_order")
      .order("created_at"),
    supabase.from("routine_logs").select("routine_item_id").eq("user_id", userId).eq("log_date", today),
    supabase
      .from("goals")
      .select("id, title, status, progress, category")
      .eq("user_id", userId)
      .eq("year", year)
      .order("sort_order")
      .order("created_at"),
    count("events"),
    count("habits"),
    count("routine_items"),
    count("goals"),
  ]);

  const failed = [
    todayRes,
    selectedRes,
    upcomingRes,
    monthRes,
    habitsRes,
    habitLogsRes,
    routineRes,
    routineLogsRes,
    goalsRes,
    ...counts,
  ].some((r) => r?.error);

  const todayEvents = (todayRes.data ?? []) as PlannerEvent[];
  const doneHabits = new Set((habitLogsRes.data ?? []).map((l) => l.habit_id as string));
  const doneRoutine = new Set((routineLogsRes.data ?? []).map((l) => l.routine_item_id as string));

  return {
    todayEvents,
    selectedEvents: selectedRes ? ((selectedRes.data ?? []) as PlannerEvent[]) : todayEvents,
    upcoming: (upcomingRes.data ?? []) as PlannerEvent[],
    eventDays: new Set(
      (monthRes.data ?? []).map((e) => isoDateInTz(new Date(e.starts_at as string), tz)),
    ),
    habits: (habitsRes.data ?? []).map((h) => ({
      id: h.id as string,
      name: h.name as string,
      done: doneHabits.has(h.id as string),
    })),
    routine: (routineRes.data ?? []).map((r) => ({
      id: r.id as string,
      name: r.name as string,
      kind: r.routine as RoutineKind,
      done: doneRoutine.has(r.id as string),
    })),
    goals: (goalsRes.data ?? []) as HomeData["goals"],
    isEmpty: !failed && counts.every((c) => (c.count ?? 0) === 0),
    failed,
  };
}
