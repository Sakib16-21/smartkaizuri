# Security Hardening Report — Smart Kaizuri

This document records every code-level, schema-level, and dependency-level security control implemented in **Smart Kaizuri – Digital Union Parishad**.

## Controls Implemented in Code & Database
1. **Direct PostgREST Leak Closed (Migration `0010`):**
   - Revoked direct `SELECT` on base tables `public.representatives` and `public.development_projects` from `anon`.
   - Exposed only column-masked views (`public_representatives`, `public_development_projects`) so unapproved phone numbers, emails, and unverified/unapproved budgets can never be queried directly using the public publishable key.
2. **Persistent Distributed Rate Limiting & Lockout (Migration `0010` + `src/lib/api/security.ts`):**
   - Added `public.security_rate_limits` (`service_role` only, zero access for `anon`/`authenticated`) + atomic PostgreSQL function `public.check_rate_limit()`.
   - Works across Vercel serverless cold starts out of the box even without Upstash Redis; automatically upgrades to Upstash Redis when `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN` are set.
   - **Per-tracking-number lockout:** 5 failed lookups on the same `tracking_number` trigger a 15-minute lockout (`429 RATE_LIMITED`), preventing brute-force guessing of `phone_last4`.
3. **Strict OWASP CSRF Protection (`verifyCsrfOrigin()`):**
   - Cookie-authenticated state-changing requests MUST include a matching `Origin` or `Referer` origin.
   - Bearer-token mobile requests and cookieless requests are exempt cleanly.
4. **Per-Request Nonce Content-Security-Policy (`src/middleware.ts` + `src/app/layout.tsx`):**
   - Eliminated static `'unsafe-inline'` in production `script-src`, replacing it with per-request cryptographic nonces (`'nonce-<nonce>' 'strict-dynamic'`) and `upgrade-insecure-requests`.
5. **Upload Abuse Prevention (`/api/v1/uploads`):**
   - Validates bucket allowlist, extension allowlist, declared MIME, file size cap, AND actual binary magic bytes (SVG/HTML blocked).
   - Enforces daily per-user upload quotas (`20/day` citizens, `100/day` staff) + logs every upload to `audit_logs`.
6. **Audit Metadata & Strict UUID Validation:**
   - Every `/api/v1/admin/*` mutation route validates path IDs via `assertUuid()`, supports optional `REQUIRE_STAFF_MFA=true` (`aal2`), and records `ipAddress`, `userAgent`, and `requestId` in append-only `audit_logs`.
   - Complaint submission retries up to 3 times on rare tracking-number collision (`23505`).
7. **Zero Production Dependency Vulnerabilities:**
   - Upgraded `zod` to `^4.6.7` and pinned `postcss` override to `^8.5.35` (`npm audit --omit=dev` → **0 vulnerabilities**).

## Final Manual Actions Required in Cloud Dashboards
- **Apply Migration `0010`:** Paste and run [202612270010_security_hardening.sql](file:///home/thunder/Code/union/supabase/migrations/202612270010_security_hardening.sql) in **Supabase Dashboard → SQL Editor** (also included in [setup-all.sql](file:///home/thunder/Code/union/supabase/setup-all.sql)).
- **Enable Staff 2FA/MFA:** Once admin/chairman/secretary enroll TOTP authenticator apps in Supabase Auth, set `REQUIRE_STAFF_MFA=true` in Vercel environment variables.
- **Optional Cloudflare Turnstile:** Set `TURNSTILE_SECRET_KEY` in Vercel (and add the widget on `/complaints`) if spam bots target the public complaint form.
- **Optional Upstash Redis:** Add `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN` for ultra-fast edge rate limiting alongside PostgreSQL fallback.
- **Secret Hygiene:** Never commit `.env.local` or share `SUPABASE_SERVICE_ROLE_KEY`. Rotate keys immediately if ever exposed.
