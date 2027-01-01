// The v0 preview runs inside a cross-site iframe, where only SameSite=None; Secure cookies are
// stored and sent. Deployed (top-level) sites keep the stricter Lax default.
export const authCookieOptions =
  process.env.NODE_ENV === "production"
    ? { secure: true, sameSite: "lax" as const }
    : { secure: true, sameSite: "none" as const };
