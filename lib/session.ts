import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Preferences, Profile } from "@/lib/prefs";

const loadSession = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [profile, prefs] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name, timezone")
      .eq("user_id", user.id)
      .maybeSingle<Profile>(),
    supabase
      .from("preferences")
      .select("theme, accent, default_year, week_starts_on, sidebar_collapsed, home_layout")
      .eq("user_id", user.id)
      .maybeSingle<Preferences>(),
  ]);

  return { supabase, user, profile: profile.data, prefs: prefs.data };
});

/** Signed-in, allow-listed user with a profile; otherwise redirects. */
export async function requireSession() {
  const session = await loadSession();
  if (!session) redirect("/auth/login");
  if (!session.profile || !session.prefs) redirect("/auth/error?reason=access");
  return { ...session, profile: session.profile, prefs: session.prefs };
}

export async function getUser() {
  const session = await loadSession();
  return session?.user ?? null;
}
