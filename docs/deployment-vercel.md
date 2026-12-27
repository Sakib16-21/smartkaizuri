# Deployment Checklist (Vercel + Supabase Cloud)

## 1. Supabase Cloud
1. Create project in **Singapore (`ap-southeast-1`)**.
2. Apply migrations `0001`–`0008` from `supabase/migrations/`.
3. Run `supabase/seed.sql`.
4. Verify all 4 Storage buckets exist (`public-notices`, `public-media`, `private-complaints`, `private-applications`).
5. Set Auth Site URL & Redirect URLs to your Vercel domain.
6. Promote the first `SUPER_ADMIN` manually in SQL Editor (see `docs/supabase-setup.md`).

## 2. Vercel Environment Variables
Configure in **Vercel Project → Settings → Environment Variables**:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_APP_URL` (e.g., `https://smart-kaizuri.vercel.app`)
- `NEXT_PUBLIC_DEFAULT_LOCALE=bn`
- `SUPABASE_SERVICE_ROLE_KEY` (Server-only — Production & Preview)
- `TRACKING_HASH_SECRET` (Random 64-char hex string from `openssl rand -hex 32`)
- `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN` (strongly recommended for multi-instance rate limiting)

## 3. Pre-Launch Official Data Checklist
Before announcing publicly to citizens of Kaizuri Union:
- Replace placeholder Chairman, Secretary, and 9 Ward Member names/photos with officially verified records.
- Verify all village names and important institutions per ward.
- Verify official service fees & processing times; set `fee_is_verified = true`, `processing_is_verified = true`, and `is_placeholder = false`.
- Only mark `budget_approved_for_public = true` and `budget_is_verified = true` for officially approved project budgets.
- Confirm local office/emergency phone numbers before setting `is_verified = true`.
- Test on an entry-level Android phone over a slow 3G/4G connection.
