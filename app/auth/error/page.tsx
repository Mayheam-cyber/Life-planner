import Link from "next/link";
import { signOut } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { getUser } from "@/lib/session";

const MESSAGES: Record<string, string> = {
  access: "This account is not allowed to use this planner.",
  signin: "Sign-in did not complete. The link may have expired, or this email is not allowed.",
};

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const { reason } = await searchParams;
  const user = await getUser();
  const message = MESSAGES[reason ?? ""] ?? "Something went wrong while signing in.";

  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <div className="flex w-full max-w-md flex-col gap-5 rounded-3xl bg-pink p-8">
        <h1 className="font-heading text-2xl font-semibold">Can&apos;t sign in</h1>
        <p className="text-pretty">{message}</p>
        <div className="flex flex-wrap gap-3">
          {user ? (
            <form action={signOut}>
              <Button type="submit" className="h-12 rounded-full px-6">
                Sign out
              </Button>
            </form>
          ) : (
            <Button
              nativeButton={false}
              render={<Link href="/auth/login" />}
              className="h-12 rounded-full px-6"
            >
              Back to sign in
            </Button>
          )}
        </div>
      </div>
    </main>
  );
}
