"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { addDays, isoDateInTz, parseDate, safeTz, startOfDayIso, weekdayOf } from "@/lib/dates";
import { normalizeLayout } from "@/lib/home-layout";

export interface ActionState {
  status: "idle" | "ok" | "error";
  message?: string;
  nonce: number;
}

export interface ActionResult {
  ok: boolean;
  message?: string;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ROUTINE_KINDS = ["morning", "evening", "weekly_reset", "custom"] as const;
const EVENT_COLORS = ["pink", "peach", "lavender", "mint"] as const;

async function context() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [profile, prefs] = await Promise.all([
    supabase.from("profiles").select("timezone").eq("user_id", user.id).maybeSingle(),
    supabase.from("preferences").select("default_year").eq("user_id", user.id).maybeSingle(),
  ]);
  if (!profile.data || !prefs.data) return null;

  const tz = safeTz(profile.data.timezone);
  const today = isoDateInTz(new Date(), tz);
  const year: number = prefs.data.default_year ?? Number(today.slice(0, 4));
  return { supabase, userId: user.id, tz, today, year };
}

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function toInt(value: string): number {
  return /^-?\d+$/.test(value) ? Number(value) : Number.NaN;
}

function atLocalTime(date: string, tz: string, hour: number, minute: number): string {
  return new Date(Date.parse(startOfDayIso(date, tz)) + (hour * 60 + minute) * 60_000).toISOString();
}

export async function quickAdd(prev: ActionState, formData: FormData): Promise<ActionState> {
  const fail = (message: string): ActionState => ({ status: "error", message, nonce: prev.nonce });
  const ctx = await context();
  if (!ctx) return fail("You are signed out.");
  const { supabase, userId, tz, year } = ctx;

  const kind = text(formData, "kind");
  let error: unknown = null;
  let done = "";

  if (kind === "event") {
    const title = text(formData, "title");
    const date = parseDate(text(formData, "date"));
    const time = text(formData, "time");
    const timeMatch = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
    if (title.length < 1 || title.length > 200) return fail("Give the event a title (up to 200 characters).");
    if (!date) return fail("Choose a valid date.");
    if (time && !timeMatch) return fail("Enter a valid time.");
    const res = await supabase.from("events").insert({
      user_id: userId,
      title,
      starts_at: timeMatch
        ? atLocalTime(date, tz, Number(timeMatch[1]), Number(timeMatch[2]))
        : startOfDayIso(date, tz),
      all_day: !timeMatch,
    });
    error = res.error;
    done = "Event added.";
  } else if (kind === "habit") {
    const name = text(formData, "name");
    const target = toInt(text(formData, "target") || "7");
    if (name.length < 1 || name.length > 120) return fail("Give the habit a name (up to 120 characters).");
    if (!(target >= 1 && target <= 7)) return fail("Days per week must be 1 to 7.");
    const res = await supabase.from("habits").insert({ user_id: userId, name, target_per_week: target });
    error = res.error;
    done = "Habit added.";
  } else if (kind === "goal") {
    const title = text(formData, "title");
    const goalYear = toInt(text(formData, "year") || String(year));
    if (title.length < 1 || title.length > 200) return fail("Give the goal a title (up to 200 characters).");
    if (!(goalYear >= 1900 && goalYear <= 2200)) return fail("Year must be between 1900 and 2200.");
    const res = await supabase.from("goals").insert({ user_id: userId, title, year: goalYear });
    error = res.error;
    done = "Goal added.";
  } else if (kind === "routine") {
    const name = text(formData, "name");
    const routine = text(formData, "routine");
    if (name.length < 1 || name.length > 160) return fail("Give the routine item a name (up to 160 characters).");
    if (!ROUTINE_KINDS.some((k) => k === routine)) return fail("Choose a routine type.");
    const res = await supabase.from("routine_items").insert({ user_id: userId, name, routine });
    error = res.error;
    done = "Routine item added.";
  } else {
    return fail("Choose what to add.");
  }

  if (error) return fail("Could not save. Nothing was added.");
  revalidatePath("/");
  return { status: "ok", message: done, nonce: prev.nonce + 1 };
}

export async function setHabitDone(habitId: string, done: boolean): Promise<ActionResult> {
  if (typeof habitId !== "string" || !UUID.test(habitId)) return { ok: false };
  const ctx = await context();
  if (!ctx) return { ok: false };
  const { supabase, userId, today } = ctx;

  const res = done
    ? await supabase
        .from("habit_logs")
        .upsert(
          { user_id: userId, habit_id: habitId, log_date: today },
          { onConflict: "habit_id,log_date", ignoreDuplicates: true },
        )
    : await supabase
        .from("habit_logs")
        .delete()
        .eq("user_id", userId)
        .eq("habit_id", habitId)
        .eq("log_date", today);
  if (res.error) return { ok: false };
  revalidatePath("/");
  return { ok: true };
}

export async function setRoutineDone(itemId: string, done: boolean): Promise<ActionResult> {
  if (typeof itemId !== "string" || !UUID.test(itemId)) return { ok: false };
  const ctx = await context();
  if (!ctx) return { ok: false };
  const { supabase, userId, today } = ctx;

  const res = done
    ? await supabase
        .from("routine_logs")
        .upsert(
          { user_id: userId, routine_item_id: itemId, log_date: today },
          { onConflict: "routine_item_id,log_date", ignoreDuplicates: true },
        )
    : await supabase
        .from("routine_logs")
        .delete()
        .eq("user_id", userId)
        .eq("routine_item_id", itemId)
        .eq("log_date", today);
  if (res.error) return { ok: false };
  revalidatePath("/");
  return { ok: true };
}

export async function saveHomeLayout(order: unknown, hidden: unknown): Promise<ActionResult> {
  const ctx = await context();
  if (!ctx) return { ok: false };
  const layout = normalizeLayout({ order, hidden });

  const res = await ctx.supabase
    .from("preferences")
    .update({ home_layout: layout })
    .eq("user_id", ctx.userId)
    .select("user_id");
  if (res.error || !res.data?.length) return { ok: false, message: "Could not save the layout." };
  revalidatePath("/");
  return { ok: true };
}

export async function removeSampleData(): Promise<ActionResult> {
  const ctx = await context();
  if (!ctx) return { ok: false, message: "You are signed out." };
  const { supabase, userId } = ctx;

  // Habit and routine logs go with their parent rows (cascade).
  const results = await Promise.all(
    ["events", "habits", "routine_items", "goals"].map((table) =>
      supabase.from(table).delete().eq("user_id", userId).eq("is_sample", true).select("id"),
    ),
  );
  if (results.some((r) => r.error)) return { ok: false, message: "Could not remove all sample data." };
  const removed = results.reduce((sum, r) => sum + (r.data?.length ?? 0), 0);
  revalidatePath("/");
  return {
    ok: true,
    message: removed ? `Removed ${removed} sample records.` : "There is no sample data to remove.",
  };
}

export async function loadSampleData(): Promise<ActionResult> {
  const ctx = await context();
  if (!ctx) return { ok: false, message: "You are signed out." };
  const { supabase, userId, tz, today, year } = ctx;

  const existing = await Promise.all(
    ["events", "habits", "routine_items", "goals"].map((table) =>
      supabase
        .from(table)
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("is_sample", true),
    ),
  );
  if (existing.some((r) => r.error)) return { ok: false, message: "Could not check existing sample data." };
  if (existing.some((r) => (r.count ?? 0) > 0)) {
    return { ok: false, message: "Sample data is already loaded. Remove it first to reload." };
  }

  const day = (offset: number) => addDays(today, offset);
  const at = (offset: number, h: number, m: number) => atLocalTime(day(offset), tz, h, m);
  const sample = { user_id: userId, is_sample: true };
  const fail = async (message: string): Promise<ActionResult> => {
    await removeSampleData();
    return { ok: false, message };
  };

  const events = [
    { offset: 0, h: 9, m: 30, len: 30, title: "Team stand-up", color: EVENT_COLORS[1], location: "Google Meet" },
    { offset: 0, h: 12, m: 30, len: 45, title: "Lunch with Sarah", color: EVENT_COLORS[3], location: "Cafe on the corner" },
    { offset: 0, h: 17, m: 0, len: 60, title: "Dentist appointment", color: EVENT_COLORS[0], location: null },
    { offset: 1, h: 10, m: 0, len: 45, title: "Project check-in with Anna", color: EVENT_COLORS[2], location: "Google Meet" },
    { offset: 2, h: null, m: 0, len: 0, title: "Mum's birthday", color: EVENT_COLORS[0], location: null },
    { offset: 3, h: 14, m: 0, len: 60, title: "Quarterly report review", color: EVENT_COLORS[2], location: "Google Meet" },
    { offset: 5, h: 19, m: 0, len: 120, title: "Dinner with friends", color: EVENT_COLORS[3], location: null },
    { offset: 9, h: 11, m: 0, len: 60, title: "Car service", color: EVENT_COLORS[1], location: null },
  ];
  const eventsRes = await supabase.from("events").insert(
    events.map((e) =>
      e.h === null
        ? {
            ...sample,
            title: e.title,
            color: e.color,
            location: e.location,
            all_day: true,
            starts_at: startOfDayIso(day(e.offset), tz),
          }
        : {
            ...sample,
            title: e.title,
            color: e.color,
            location: e.location,
            all_day: false,
            starts_at: at(e.offset, e.h, e.m),
            ends_at: at(e.offset, e.h, e.m + e.len),
          },
    ),
  );
  if (eventsRes.error) return fail("Could not load sample events.");

  const habits = [
    { name: "Drink 2 litres of water", color: "mint", target: 7, done: [0, -1, -2, -3, -5] },
    { name: "Read for 20 minutes", color: "lavender", target: 5, done: [-1, -2, -4] },
    { name: "Walk 8,000 steps", color: "peach", target: 7, done: [-1, -3] },
    { name: "Evening stretch", color: "pink", target: 4, done: [0, -2] },
  ];
  const habitsRes = await supabase
    .from("habits")
    .insert(
      habits.map((h, i) => ({
        ...sample,
        name: h.name,
        color: h.color,
        target_per_week: h.target,
        sort_order: i,
      })),
    )
    .select("id, name");
  if (habitsRes.error || !habitsRes.data) return fail("Could not load sample habits.");
  const habitLogs = habitsRes.data.flatMap((row) => {
    const def = habits.find((h) => h.name === row.name);
    return (def?.done ?? []).map((offset) => ({
      user_id: userId,
      habit_id: row.id as string,
      log_date: day(offset),
    }));
  });
  if (habitLogs.length) {
    const logsRes = await supabase.from("habit_logs").insert(habitLogs);
    if (logsRes.error) return fail("Could not load sample habit history.");
  }

  const everyDay = [0, 1, 2, 3, 4, 5, 6];
  const routine = [
    { name: "Make the bed", routine: "morning", days: everyDay, doneToday: true },
    { name: "Vitamins and a glass of water", routine: "morning", days: everyDay, doneToday: true },
    { name: "Plan the day", routine: "morning", days: everyDay, doneToday: false },
    { name: "Tidy the kitchen", routine: "evening", days: everyDay, doneToday: false },
    { name: "Lay out tomorrow's clothes", routine: "evening", days: everyDay, doneToday: false },
    { name: "Weekly reset: clear the inbox", routine: "weekly_reset", days: [weekdayOf(today)], doneToday: false },
  ];
  const routineRes = await supabase
    .from("routine_items")
    .insert(
      routine.map((r, i) => ({
        ...sample,
        name: r.name,
        routine: r.routine,
        days_of_week: r.days,
        sort_order: i,
      })),
    )
    .select("id, name");
  if (routineRes.error || !routineRes.data) return fail("Could not load sample routine items.");
  const routineLogs = routineRes.data
    .filter((row) => routine.find((r) => r.name === row.name)?.doneToday)
    .map((row) => ({ user_id: userId, routine_item_id: row.id as string, log_date: today }));
  if (routineLogs.length) {
    const logsRes = await supabase.from("routine_logs").insert(routineLogs);
    if (logsRes.error) return fail("Could not load sample routine history.");
  }

  const goals = [
    { title: "Run a 10k", category: "Fitness", progress: 40, status: "active" },
    { title: "Read 24 books", category: "Learning", progress: 25, status: "active" },
    { title: "Build a three-month emergency fund", category: "Money", progress: 60, status: "active" },
    { title: "Learn conversational Spanish", category: "Learning", progress: 10, status: "active" },
    { title: "Declutter the house", category: "Home", progress: 100, status: "done" },
  ];
  const goalsRes = await supabase
    .from("goals")
    .insert(goals.map((g, i) => ({ ...sample, ...g, year, sort_order: i })));
  if (goalsRes.error) return fail("Could not load sample goals.");

  revalidatePath("/");
  return { ok: true, message: "Sample data loaded." };
}
