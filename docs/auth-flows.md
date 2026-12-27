# Authentication Flows (Web & Future Android App)

## 1. Web Browser (Next.js App Router)
- Uses `@supabase/ssr` with HttpOnly, `SameSite=Lax`, `Secure` cookies.
- Middleware (`middleware.ts`) refreshes sessions and redirects unauthenticated users away from `/citizen` and `/admin`.
- Role-based authorization is enforced **server-side** in layouts, Server Components, API Route Handlers, and PostgreSQL RLS policies.
- State-changing cookie requests also pass CSRF Origin validation (`verifyCsrfOrigin()`).

## 2. Future Android App (React Native + Expo)
1. Install `@supabase/supabase-js` and `expo-secure-store` (for persisting refresh tokens securely on device).
2. Sign in directly with Supabase Auth (`signInWithPassword` or future BD SMS OTP via Auth Hook).
3. Attach the returned access token on every request to Smart Kaizuri `/api/v1/*`:
   ```http
   Authorization: Bearer <supabase_access_token>
   Content-Type: application/json
   ```
4. Call `GET /api/v1/auth/me` after login to fetch the user's profile, role, and permission codes.
5. Call `POST /api/v1/auth/device-token` with the Expo Push Token / FCM token to opt in to notice and status notifications.

## 3. Privilege Escalation Protection
- Public sign-ups always receive the `CITIZEN` role via PostgreSQL trigger `handle_new_user()`.
- Client-supplied `role` fields are ignored everywhere.
- Trigger `prevent_profile_privilege_escalation()` blocks any non-`SUPER_ADMIN` user from modifying `role_id` or `is_active`.
