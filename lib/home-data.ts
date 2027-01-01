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

export interface HomeData {
  todayEvents: PlannerEvent[];
  selectedEvents: PlannerEvent[];
  eventDays: Set<string>;
  habits: { id: string; name: string; done: boolean }[];
  routine: { id: string; name: string; done: boolean }[];
  goals: { id: string; title: string; status: string; progress: number }[];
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
}): Promise<HomeData> {
  const { supabase, userId, tz, today, selected, month, year } = args;

  const dayRange = (date: string) => ({
    from: startOfDayIso(date, tz),
    to: startOfDayIso(addDays(date, 1), tz),
  });
  const events = (date: string) => {
    const { from, to } = dayRange(date);
    return supabase
      .from("events")
      .select(EVENT_COLUMNS)
      .eq("user_id", userId)
      .gte("starts_at", from)
      .lt("starts_at", to)
      .order("starts_at");
  };

  const monthFrom = startOfDayIso(`${month}-01`, tz);
  const monthTo = startOfDayIso(`${addMonths(month, 1)}-01`, tz);

  const [todayRes, selectedRes, monthRes, habitsRes, habitLogsRes, routineRes, routineLogsRes, goalsRes] =
    await Promise.all([
      events(today),
      selected === today ? Promise.resolve(null) : events(selected),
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
        .order("sort_order"),
      supabase.from("habit_logs").select("habit_id").eq("user_id", userId).eq("log_date", today),
      supabase
        .from("routine_items")
        .select("id, name")
        .eq("user_id", userId)
        .is("archived_at", null)
        .contains("days_of_week", [weekdayOf(today)])
        .order("sort_order"),
      supabase.from("routine_logs").select("routine_item_id").eq("user_id", userId).eq("log_date", today),
      supabase
        .from("goals")
        .select("id, title, status, progress")
        .eq("user_id", userId)
        .eq("year", year)
        .order("sort_order"),
    ]);

  const results = [todayRes, selectedRes, monthRes, habitsRes, habitLogsRes, routineRes, routineLogsRes, goalsRes];
  const failed = results.some((r) => r?.error);

  const todayEvents = (todayRes.data ?? []) as PlannerEvent[];
  const doneHabits = new Set((habitLogsRes.data ?? []).map((l) => l.habit_id as string));
  const doneRoutine = new Set((routineLogsRes.data ?? []).map((l) => l.routine_item_id as string));

  return {
    todayEvents,
    selectedEvents: selectedRes ? ((selectedRes.data ?? []) as PlannerEvent[]) : todayEvents,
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
      done: doneRoutine.has(r.id as string),
    })),
    goals: (goalsRes.data ?? []) as HomeData["goals"],
    failed,
  };
}
