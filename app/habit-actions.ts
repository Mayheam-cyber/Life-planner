"use server";

import { revalidatePath } from "next/cache";
import { getActionContext } from "@/lib/action-context";
import { addDays, parseDate } from "@/lib/dates";
import type { ActionResult, ActionState } from "@/app/home-actions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const COLORS = ["pink", "peach", "lavender", "mint"] as const;

function revalidate() {
  revalidatePath("/habits");
  revalidatePath("/");
}

export async function addHabit(prev: ActionState, formData: FormData): Promise<ActionState> {
  const fail = (message: string): ActionState => ({ status: "error", message, nonce: prev.nonce });
  const ctx = await getActionContext();
  if (!ctx) return fail("You are signed out.");

  const name = String(formData.get("name") ?? "").trim();
  const targetRaw = String(formData.get("target") ?? "7");
  const target = /^\d$/.test(targetRaw) ? Number(targetRaw) : Number.NaN;
  const color = String(formData.get("color") ?? "mint");

  if (name.length < 1 || name.length > 120) return fail("Give the habit a name (up to 120 characters).");
  if (!(target >= 1 && target <= 7)) return fail("Days per week must be 1 to 7.");
  if (!COLORS.some((c) => c === color)) return fail("Choose a colour.");

  const { error } = await ctx.supabase
    .from("habits")
    .insert({ user_id: ctx.userId, name, target_per_week: target, color });
  if (error) return fail("Could not save. Nothing was added.");

  revalidate();
  return { status: "ok", message: "Habit added.", nonce: prev.nonce + 1 };
}

export async function setHabitLog(habitId: string, date: string, done: boolean): Promise<ActionResult> {
  if (typeof habitId !== "string" || !UUID.test(habitId)) return { ok: false };
  const day = parseDate(date);
  const ctx = await getActionContext();
  if (!ctx || !day) return { ok: false };
  if (day > ctx.today || day < addDays(ctx.today, -400)) {
    return { ok: false, message: "You can only change days up to today." };
  }

  const res = done
    ? await ctx.supabase
        .from("habit_logs")
        .upsert(
          { user_id: ctx.userId, habit_id: habitId, log_date: day },
          { onConflict: "habit_id,log_date", ignoreDuplicates: true },
        )
    : await ctx.supabase
        .from("habit_logs")
        .delete()
        .eq("user_id", ctx.userId)
        .eq("habit_id", habitId)
        .eq("log_date", day);
  if (res.error) return { ok: false };

  revalidate();
  return { ok: true };
}

/** Hides the habit everywhere; its history is kept. */
export async function archiveHabit(habitId: string): Promise<ActionResult> {
  if (typeof habitId !== "string" || !UUID.test(habitId)) return { ok: false };
  const ctx = await getActionContext();
  if (!ctx) return { ok: false };

  const res = await ctx.supabase
    .from("habits")
    .update({ archived_at: new Date().toISOString() })
    .eq("user_id", ctx.userId)
    .eq("id", habitId)
    .is("archived_at", null)
    .select("id");
  if (res.error || !res.data?.length) return { ok: false, message: "Could not archive that habit." };

  revalidate();
  return { ok: true };
}
