"use client";

import { useState } from "react";
import { Loader2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { createClient } from "@/lib/supabase/client";

function callbackUrl() {
  return (
    process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ??
    `${window.location.origin}/auth/callback`
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M21.35 11.1H12v2.98h5.35c-.23 1.4-1.6 4.1-5.35 4.1a6.2 6.2 0 0 1 0-12.4c1.95 0 3.26.83 4 1.54l2.04-1.97C17.7 3.9 15.05 2.8 12 2.8a9.2 9.2 0 1 0 0 18.4c5.3 0 8.8-3.73 8.8-8.98 0-.6-.07-1.06-.15-1.52z" />
    </svg>
  );
}

export function LoginForm({ googleEnabled }: { googleEnabled: boolean }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [busyGoogle, setBusyGoogle] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signInWithGoogle() {
    setBusyGoogle(true);
    setError(null);
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callbackUrl() },
    });
    if (error) {
      setError("Could not start Google sign-in. Use the email link instead.");
      setBusyGoogle(false);
    }
  }

  async function sendLink(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setError(null);
    const { error } = await createClient().auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: callbackUrl() },
    });
    if (error) {
      setStatus("error");
      setError(
        error.status === 429 || error.code === "over_email_send_rate_limit"
          ? "Too many emails sent. Wait a few minutes and try again."
          : error.code === "email_address_not_authorized"
            ? "The built-in mailer can only email addresses on your Supabase team. Add custom SMTP in Supabase to send to other addresses."
            : error.code === "email_address_invalid"
              ? "That email address is not valid."
              : "Could not send a link. This app is private: only the owner's email can sign in.",
      );
      return;
    }
    setStatus("sent");
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-3xl font-semibold">Sign in</h2>
        <p className="text-muted-foreground">
          {googleEnabled ? "Use the owner's Google account or email." : "Use the owner's email to get a sign-in link."}
        </p>
      </div>

      {googleEnabled ? (
        <>
          <Button
            type="button"
            variant="outline"
            className="h-14 rounded-full text-base"
            onClick={signInWithGoogle}
            disabled={busyGoogle}
          >
            {busyGoogle ? <Loader2 className="animate-spin" data-icon="inline-start" /> : <GoogleMark />}
            Continue with Google
          </Button>

          <div className="flex items-center gap-3 text-sm text-muted-foreground" role="separator">
            <span className="h-px flex-1 bg-border" />
            or
            <span className="h-px flex-1 bg-border" />
          </div>
        </>
      ) : null}

      {status === "sent" ? (
        <div
          role="status"
          className="flex flex-col gap-1 rounded-3xl bg-mint p-5 text-card-foreground"
        >
          <p className="font-medium">Check your inbox</p>
          <p className="text-sm">
            A sign-in link is on its way to {email.trim()}. Open it in this browser.
          </p>
        </div>
      ) : (
        <form onSubmit={sendLink}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                id="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-14 rounded-full px-5 text-base"
              />
            </Field>
            <Button
              type="submit"
              className="h-14 rounded-full text-base"
              disabled={status === "sending"}
            >
              {status === "sending" ? (
                <Loader2 className="animate-spin" data-icon="inline-start" />
              ) : (
                <Mail data-icon="inline-start" />
              )}
              Email me a sign-in link
            </Button>
          </FieldGroup>
        </form>
      )}

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
