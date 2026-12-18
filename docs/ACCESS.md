# Access control: setup and administration

RADKIT is for a small team. A co-worker opens the app, types their **name** and taps **Request access**: no email, no password. The administrator approves the request from the **Admin** dashboard, and from then on RADKIT opens on that device without asking again.

The administrator signs in with an email and password at **`/admin`**. Nothing in the app links to that address: type it in the browser (for example `https://radkit.vercel.app/admin`). Once signed in, the shield icon in the top bar leads back to the dashboard.

Requests and statuses are stored in **Supabase** (free plan). The app itself is a static site on Vercel.

## How it works

| Status | What the user sees | Admin actions |
| --- | --- | --- |
| `pending` | "Request under review", with a *Check again* button | Approve, Decline, Delete |
| `approved` | The full app | Revoke |
| `rejected` | "Request declined" | Approve, Delete |
| `revoked` | "Access suspended" | Restore, Delete |

- A request stores the name typed by the co-worker. Behind it is a Supabase *anonymous* account whose session is kept on the device, so access is remembered there. The status always starts as `pending`: the request form cannot set it.
- If a co-worker clears the browser data or changes device, they simply request access again and the administrator approves the new request (the old one can be deleted).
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

### 3. Configure sign-in

In **Authentication → Sign In / Providers**:

- Turn on **Allow anonymous sign-ins** (this is how co-workers request access with a name only).
- Keep the **Email** provider on (used only by the administrator's account).

In **Authentication → Users**, click **Add user → Create new user**, enter the administrator's email and a strong password, and tick **Auto Confirm User**. No email is ever sent, so no SMTP setup is needed.

### 4. Connect the app

From **Project Settings → API Keys**, copy the **Project URL** and the **publishable key** (`sb_publishable_…`; the legacy `anon` key also works). Never use the `secret` / `service_role` key in the app.

In Vercel, **Project → Settings → Environment Variables**, add for Production, Preview and Development:

| Name | Value |
| --- | --- |
| `VITE_SUPABASE_URL` | `https://<project-ref>.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_…` |

Redeploy. For local development, copy `.env.example` to `.env.local` with the same values.

### 5. Make yourself administrator

In Supabase **SQL Editor**, run:

```sql
select public.make_admin('your@email.com');
```

Then open `/admin` in the app and sign in with that email and password. `make_admin` can only be run from the SQL Editor; it cannot be called from the app.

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
