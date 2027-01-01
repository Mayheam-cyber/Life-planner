import { createClient } from "@/lib/supabase/server";
import { isoDateInTz, safeTz } from "@/lib/dates";

/** Signed-in, profiled user plus their "today" and planning year, or null. */
export async function getActionContext() {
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
