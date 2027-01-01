"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  PREF_COOKIE_OPTIONS,
  parseAccent,
  parseTheme,
  THEMES,
  ACCENTS,
} from "@/lib/prefs";
import { safeTz } from "@/lib/dates";

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/auth/login");
}

export async function setSidebarCollapsed(collapsed: boolean) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;
  await supabase
    .from("preferences")
    .update({ sidebar_collapsed: collapsed === true })
    .eq("user_id", user.id);
}

export interface SettingsState {
  status: "idle" | "ok" | "error";
  message?: string;
}

export async function saveSettings(
  _prev: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "error", message: "You are signed out." };

  const displayName = String(formData.get("display_name") ?? "").trim();
  const timezone = String(formData.get("timezone") ?? "").trim();
  const yearRaw = String(formData.get("default_year") ?? "").trim();
  const weekStart = Number(formData.get("week_starts_on"));
  const themeRaw = formData.get("theme");
  const accentRaw = formData.get("accent");

  if (displayName.length > 80) {
    return { status: "error", message: "Name must be 80 characters or fewer." };
  }
  if (!timezone || safeTz(timezone) !== timezone) {
    return { status: "error", message: "Enter a valid timezone, e.g. Europe/London." };
  }
  const year = yearRaw === "" ? null : Number(yearRaw);
  if (year !== null && (!Number.isInteger(year) || year < 1900 || year > 2200)) {
    return { status: "error", message: "Year must be between 1900 and 2200." };
  }
  if (weekStart !== 0 && weekStart !== 1) {
    return { status: "error", message: "Choose Monday or Sunday." };
  }
  if (!THEMES.some((t) => t === themeRaw) || !ACCENTS.some((a) => a.id === accentRaw)) {
    return { status: "error", message: "Choose a valid theme and accent." };
  }
  const theme = parseTheme(themeRaw);
  const accent = parseAccent(accentRaw);

  const [profile, prefs] = await Promise.all([
    supabase
      .from("profiles")
      .update({ display_name: displayName || null, timezone })
      .eq("user_id", user.id)
      .select("user_id"),
    supabase
      .from("preferences")
      .update({ theme, accent, default_year: year, week_starts_on: weekStart })
      .eq("user_id", user.id)
      .select("user_id"),
  ]);

  if (profile.error || prefs.error || !profile.data?.length || !prefs.data?.length) {
    return { status: "error", message: "Could not save. Nothing was changed." };
  }

  const jar = await cookies();
  jar.set("theme", theme, PREF_COOKIE_OPTIONS);
  jar.set("accent", accent, PREF_COOKIE_OPTIONS);
  revalidatePath("/", "layout");
  return { status: "ok", message: "Saved." };
}
