# 2027 Tracker

Private life planner. Next.js, Tailwind, shadcn/ui, Supabase.

- Migrations: `supabase/migrations/` (run in order).
- Env: see `.env.example`. Only the URL and anon/publishable key are used; never add a service-role key.
- Access is limited to emails in `public.allowed_emails` (before-user-created hook + RLS).
