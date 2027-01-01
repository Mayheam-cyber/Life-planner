import { AppShell } from "@/components/shell/app-shell";
import { isoDateInTz, safeTz } from "@/lib/dates";
import { requireSession } from "@/lib/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { profile, prefs } = await requireSession();
  const year =
    prefs.default_year ?? Number(isoDateInTz(new Date(), safeTz(profile.timezone)).slice(0, 4));

  return (
    <AppShell year={year} initialCollapsed={prefs.sidebar_collapsed}>
      {children}
    </AppShell>
  );
}
