import type { Metadata } from "next";
import { signOut } from "@/app/actions";
import { SettingsForm } from "@/components/account/settings-form";
import { Button } from "@/components/ui/button";
import { requireSession } from "@/lib/session";

export const metadata: Metadata = { title: "Account · 2027 Tracker" };

export default async function AccountPage() {
  const { user, profile, prefs } = await requireSession();

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-heading text-4xl font-semibold">Account</h1>
        <p className="text-muted-foreground">Signed in as {user.email}</p>
      </header>

      <SettingsForm
        initial={{
          displayName: profile.display_name ?? "",
          timezone: profile.timezone,
          defaultYear: prefs.default_year,
          weekStartsOn: prefs.week_starts_on === 0 ? 0 : 1,
          theme: prefs.theme,
          accent: prefs.accent,
        }}
      />

      <form action={signOut}>
        <Button type="submit" variant="outline" className="h-12 rounded-full px-6">
          Sign out
        </Button>
      </form>
    </div>
  );
}
