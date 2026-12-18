# Access control: setup and administration

RADKIT is invite-only. Visitors see a **Request access** screen; the app opens only once an administrator approves the request from the **Admin** dashboard (`/admin`, shield icon in the top bar).

Accounts, requests and statuses are stored in **Supabase** (free plan: 50,000 monthly active users, 500 MB database). Nothing else changes in hosting: the app is still a static site on Vercel.

## How it works

| Status | What the user sees | Admin actions |
| --- | --- | --- |
| `pending` | "Request under review", with a *Check again* button | Approve, Decline, Delete |
| `approved` | The full app | Revoke |
| `rejected` | "Request declined" | Approve, Delete |
| `revoked` | "Access suspended" | Restore, Delete |

- A request stores the name, email, profession, hospital or school, and an optional message. The status always starts as `pending`: the sign-up form cannot set it.
- Users can only read their own row. Only approved administrators can read every row and change statuses, and only through the database functions in [`supabase/schema.sql`](../supabase/schema.sql). An administrator cannot revoke or delete themselves, and an approved account must be revoked before it can be deleted.
- The status is re-checked every time the app is opened or comes back to the foreground. The last known status is kept on the device so approved users can still open RADKIT offline (a revocation applies the next time the device is online).
- The incidence content is part of the app bundle. The gate stops people from using RADKIT, but it is not encryption of the content itself.

## One-time setup (about 10 minutes)

### 1. Create the Supabase project

1. Sign up at [supabase.com](https://supabase.com) (free) and click **New project**.
2. Name it `radkit`, choose a strong database password (keep it somewhere safe), and pick the region closest to your users (e.g. *West EU (Paris)*).

### 2. Create the tables and rules

1. In the project, open **SQL Editor → New query**.
2. Paste the whole content of [`supabase/schema.sql`](../supabase/schema.sql) and click **Run**. It should end with *Success. No rows returned*.

### 3. Configure sign-ups

In **Authentication → Sign In / Providers → Email**:

- Keep **Enable Email provider** on.
- Turn **Confirm email** **off**. Supabase's built-in mailer only delivers to members of your Supabase team unless you add your own SMTP server, so confirmation emails would never reach new users. Your manual approval is the real check.

In **Authentication → URL Configuration**:

- **Site URL**: your Vercel address, e.g. `https://radkit.vercel.app`.
- **Redirect URLs**: add `https://radkit.vercel.app/**` and `http://localhost:5173/**`.

Optional, for "Forgot password?" emails to reach users: **Authentication → Emails → SMTP Settings** with a free SMTP provider (for example Resend, 3,000 emails per month free). Without it, a user who forgets their password can be deleted and request access again.

### 4. Connect the app

From **Project Settings → API Keys**, copy the **Project URL** and the **publishable key** (`sb_publishable_…`; the legacy `anon` key also works). Never use the `secret` / `service_role` key in the app.

In Vercel, **Project → Settings → Environment Variables**, add for Production, Preview and Development:

| Name | Value |
| --- | --- |
| `VITE_SUPABASE_URL` | `https://<project-ref>.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_…` |

Redeploy. For local development, copy `.env.example` to `.env.local` with the same values.

### 5. Make yourself administrator

1. Open the deployed app and **request access** with your own email.
2. In Supabase **SQL Editor**, run:

   ```sql
   select public.make_admin('your@email.com');
   ```

3. Back in the app, click **Check again**. You are in, with the shield icon leading to the dashboard.

`make_admin` can only be run from the SQL Editor; it cannot be called from the app.

## Keeping the free project awake

Free Supabase projects pause after 7 days without activity. `vercel.json` schedules a daily Vercel cron (`/api/keepalive`, 06:00 UTC, free on the Hobby plan) that pings the database so this does not happen.

## Local testing

With the [Supabase CLI](https://supabase.com/docs/guides/local-development) and Docker:

```bash
npx supabase init && npx supabase start
psql postgresql://postgres:postgres@127.0.0.1:54322/postgres -f supabase/schema.sql
# put the printed API URL and publishable key in .env.local, then
npm run dev
```
