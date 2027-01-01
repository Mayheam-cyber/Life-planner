import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { getUser } from "@/lib/session";
import { isGoogleEnabled } from "@/lib/supabase/providers";

export default async function LoginPage() {
  if (await getUser()) redirect("/");
  const year = new Date().getFullYear();
  const googleEnabled = await isGoogleEnabled();

  return (
    <main className="flex min-h-dvh flex-col lg:flex-row">
      <section className="flex flex-col justify-between gap-12 bg-sidebar p-8 text-sidebar-foreground lg:w-[42%] lg:p-14">
        <p className="text-xs font-medium tracking-widest text-sidebar-muted uppercase">
          Private planner
        </p>
        <div className="flex flex-col gap-3">
          <h1 className="font-heading text-5xl font-semibold text-balance lg:text-6xl">
            {year} Tracker
          </h1>
          <p className="max-w-sm text-pretty text-sidebar-muted">
            One calm place for your calendar, goals, habits and routines.
          </p>
        </div>
      </section>
      <section className="flex flex-1 items-center justify-center p-6 lg:p-14">
        <LoginForm googleEnabled={googleEnabled} />
      </section>
    </main>
  );
}
