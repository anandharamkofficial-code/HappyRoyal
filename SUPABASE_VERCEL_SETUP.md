# Happy Royal — Supabase & Vercel Setup Guide

The Admin Login screen displays **"Supabase Setup Required"** whenever `VITE_SUPABASE_URL` or `VITE_SUPABASE_PUBLISHABLE_KEY` is missing, still set to a placeholder, or invalid in the running environment.

No credentials are hardcoded, and mock authentication is intentionally disabled. Follow these steps to connect your live Supabase project and deploy to Vercel.

---

## 1. Create & Configure Your Supabase Project

1. Sign in to [Supabase](https://supabase.com/dashboard) and open (or create) your project.
2. Go to **SQL Editor → New Query**.
3. Copy the entire contents of **`supabase/schema.sql`** and click **Run**.
   This creates:
   - Tables: `admin_users`, `site_content`, `leadership_profiles`, `team_members`, `contact_info`, `enquiries`
   - Helper functions: `set_updated_at()`, `is_admin()`, `is_super_admin()`
   - Row Level Security (RLS) policies on all 6 tables
   - Explicit schema/table/function privileges aligned with RLS
   - Storage bucket: `happy-royal-media` (public read, 5 MB limit, JPEG/PNG/WebP only) with admin-only write policies
   - Singleton seed rows for `site_content` (`id = 1`) and `contact_info` (`id = 1`)

---

## 2. Create Your Authorized Admin Account

1. In Supabase Dashboard, go to **Authentication → Providers → Email**.
   - Keep **Email** enabled.
   - Disable **Allow new users to sign up** so only invited/created admins exist.
2. Go to **Authentication → Users → Add user → Create new user**.
   - Enter your admin email and a strong password.
   - Enable **Auto Confirm User**.
3. Go back to **SQL Editor** and run (replacing `your-admin@example.com` with the exact email you created):

```sql
INSERT INTO public.admin_users (user_id, email, role, full_name)
SELECT id, email, 'super_admin', 'Happy Royal Admin'
FROM auth.users
WHERE email = 'your-admin@example.com'
ON CONFLICT (user_id) DO UPDATE SET
  role = EXCLUDED.role,
  email = EXCLUDED.email;
```

4. Confirm the user appears:

```sql
SELECT user_id, email, role FROM public.admin_users;
```

---

## 3. Copy Your Supabase API Keys (Never Use Secret Keys)

In Supabase Dashboard, go to **Project Settings → API Keys**:

- **Project URL** → `VITE_SUPABASE_URL` (e.g. `https://abcdefghijkl.supabase.co`)
- **Publishable key** (`sb_publishable_...`) or **legacy `anon` public key** → `VITE_SUPABASE_PUBLISHABLE_KEY`

**Never** copy `service_role` or `sb_secret_...` keys into frontend code, `.env.local`, or Vercel `VITE_*` variables.

---

## 4. Configure Local Development

Create a `.env.local` file in the project root (already ignored by `.gitignore`):

```env
VITE_SUPABASE_URL="https://YOUR_PROJECT_REF.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="YOUR_PUBLISHABLE_OR_ANON_KEY"
```

Then restart your dev server:

```bash
npm install
npm run dev
```

Open `http://localhost:3000/admin` and sign in with your authorized admin account.

---

## 5. Deploy to Vercel

1. Push the project repository to GitHub (make sure `.env.local` is **not** committed).
2. In [Vercel](https://vercel.com), click **Add New → Project** and import your repository.
3. Verify build settings (also configured in `vercel.json`):
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Open **Project Settings → Environment Variables** and add for **Production**, **Preview**, and **Development**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
5. Click **Redeploy** (Vite embeds `VITE_*` variables at build time, so changing env vars requires a new build).
6. In **Supabase → Authentication → URL Configuration**, add your production Vercel domain (e.g. `https://your-domain.vercel.app`) to **Site URL** and **Redirect URLs**.

---

## 6. Post-Deployment Checklist

- `/` loads Hero, About, Founder, Partners, Team, and Contact sections from Supabase.
- `/admin` shows the sign-in form (without the "Supabase Setup Required" banner).
- Authorized admin sign-in succeeds; non-admin users are denied and signed out.
- Editing **Website Content**, **Founder & Partners**, **Team Members**, and **Contact & Social** persists to Supabase and updates the public site.
- Uploading a JPEG, PNG, or WebP photo (≤ 5 MB) saves to the `happy-royal-media` bucket and renders on the public site.
- Submitting the public **Contact** form inserts a row in `public.enquiries` visible under **Admin → Enquiries**.
