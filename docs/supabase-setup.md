# Supabase Setup Guide — Smart Kaijuri

Follow these steps to connect **Smart Kaijuri – Digital Union Parishad** to a live Supabase Cloud project.

## 1. Create the Supabase Project
1. Sign in to [Supabase](https://supabase.com) and create a new project.
2. Recommended region: **Singapore (`ap-southeast-1`)** for lowest latency from Bangladesh.
3. Save your database password securely outside this repository.

## 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your project credentials:

```bash
cp .env.example .env.local
```

Generate a random `TRACKING_HASH_SECRET`:
```bash
openssl rand -hex 32
```

> **Security rule:** Never prefix `SUPABASE_SERVICE_ROLE_KEY` or `TRACKING_HASH_SECRET` with `NEXT_PUBLIC_`.

## 3. Apply SQL Migrations (8 files, in order)
Option A — **Supabase CLI** (recommended):
```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

Option B — **Supabase SQL Editor**:
Run each file in `supabase/migrations/` in filename order:
1. `202612240001_extensions_and_utilities.sql`
2. `202612240002_rbac_wards_profiles.sql`
3. `202612240003_villages_reps_availability.sql`
4. `202612240004_notices_and_services.sql`
5. `202612240005_complaints_and_applications.sql`
6. `202612240006_projects_contacts_system.sql`
7. `202612240007_indexes_and_triggers.sql`
8. `202612240008_rls_and_storage_policies.sql`
9. `202612250009_grants_for_supabase_roles.sql` (explicit `anon`/`authenticated` grants required on newer Supabase projects using `sb_publishable_*` keys)

Then run `supabase/seed.sql` to populate:
- 5 roles (`SUPER_ADMIN`, `CHAIRMAN`, `SECRETARY`, `MEMBER`, `CITIZEN`)
- 24 permission codes & default mappings
- 9 wards of Kaijuri Union Parishad
- 8 core citizen services (fees & times marked unverified until officially approved)
- Verified national emergency numbers (`999`, `333`, `109`)
- Clearly marked placeholder Chairman & Secretary slots

> **Optional Notice Approval Rule:** If you want **only** `CHAIRMAN` to publish notices (requiring `SECRETARY` to submit drafts), run:
> ```sql
> DELETE FROM public.role_permissions
> WHERE role_id = (SELECT id FROM public.roles WHERE code = 'SECRETARY')
>   AND permission_id = (SELECT id FROM public.permissions WHERE code = 'notices.publish');
> ```

## 4. Verify Auth Redirect URLs
In **Supabase Dashboard → Authentication → URL Configuration**:
- Site URL: `http://localhost:3000` (replace with Vercel URL in production)
- Additional Redirect URLs:
  - `http://localhost:3000/auth/callback`
  - `https://<your-vercel-domain>/auth/callback`

## 5. Promote the First `SUPER_ADMIN`
Public registration **always** assigns `CITIZEN`. After registering your admin email once via `/register`, promote it in SQL Editor:

```sql
UPDATE public.profiles
SET role_id = (SELECT id FROM public.roles WHERE code = 'SUPER_ADMIN')
WHERE id = (SELECT id FROM auth.users WHERE email = 'admin@example.com');
```

## 6. Storage Buckets
Migration `0008` creates these 4 buckets automatically:
- `public-notices` (public read, PDF/JPG/PNG/WebP ≤ 5 MB)
- `public-media` (public read, JPG/PNG/WebP ≤ 3 MB)
- `private-complaints` (private, short-lived signed URLs only, JPG/PNG/WebP ≤ 3 MB)
- `private-applications` (private, short-lived signed URLs only, PDF/JPG/PNG/WebP ≤ 5 MB)

## 7. Future Android / SMS OTP Notes
- Mobile clients authenticate against `/api/v1/*` with `Authorization: Bearer <supabase_access_token>`.
- Bangladesh SMS OTP can be enabled later via **Supabase Auth Hooks** without changing the REST API contract.
