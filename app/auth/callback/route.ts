import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { PREF_COOKIE_OPTIONS, parseAccent, parseTheme } from "@/lib/prefs";

function safeNext(value: string | null): string {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/";
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));

  if (searchParams.get("error") || !code) {
    return NextResponse.redirect(`${origin}/auth/error?reason=signin`);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    return NextResponse.redirect(`${origin}/auth/error?reason=signin`);
  }

  // Carry the saved theme and accent over to this device.
  const { data: prefs } = await supabase
    .from("preferences")
    .select("theme, accent")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (prefs) {
    const jar = await cookies();
    jar.set("theme", parseTheme(prefs.theme), PREF_COOKIE_OPTIONS);
    jar.set("accent", parseAccent(prefs.accent), PREF_COOKIE_OPTIONS);
  }

  return NextResponse.redirect(`${origin}${next}`);
}
