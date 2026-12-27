# স্মার্ট কৈজুরী – ডিজিটাল ইউনিয়ন পরিষদ (Smart Kaijuri)

> **"আপনার ইউনিয়ন, আপনার সেবা, এখন হাতের মুঠোয়।"**  
> Digital Union Parishad Management & Citizen Service Platform for **10 No. Kaijuri Union Parishad, Shahjadpur, Sirajganj, Bangladesh**.

Built as a **Bangla-first**, mobile-friendly civic-tech web platform with a versioned, Bearer-JWT-ready REST API (`/api/v1/*`) designed to power a future **React Native + Expo** Android app without rebuilding the backend.

---

## Core Features

### Public Website (No Login Required)
- **Bangla-First Experience:** Strictly Bangla (`bn`) with `Hind Siliguri` + `Inter` typography, browser auto-translate disabled (`notranslate`), and cookie-backed **Day / Night Mode** toggle (`রাত / দিন`).
- **Hero & Banner Slideshow:** Bangladesh red-green & pine-teal civic hero with an auto-detected `16:7` banner slideshow (`public/images/hero/`).
- **Digital Notice Board (`/notices`):** Search, category filter, urgent highlights, archive toggle, and PDF/image attachments.
- **Chairman & Member Availability (`/availability`):** Manually reported status updates with timestamp and transparency disclaimer (no GPS tracking or automated attendance claims).
- **Citizen Service Directory (`/services`):** Guides for 8 core Union Parishad services with eligibility, required documents, procedure, and verified/unverified fee markers.
- **Complaint Management & Tracking (`/complaints`, `/complaints/track`):** Non-sequential tracking codes (`KJ-YYYY-XXXXXX`), HMAC-SHA256 verification via last 4 phone digits, and sanitized public status timelines.
- **9 Wards Directory (`/wards`):** Dedicated pages for Wards 1–9 (representatives, villages, institutions, development activities).
- **Development Projects (`/projects`):** Project status & progress bars — unverified/unapproved budgets are masked at the database view level.
- **Citizen Website Suggestions (`/#suggestions`):** Public feedback section with optional contact info and multi-layer anti-abuse protection.
- **Emergency Contacts (`/contacts`) & Privacy Policy (`/privacy`):** Verified tap-to-call numbers (`999`, `333`, `109`).

### Dashboards & RBAC
- **5 Roles & 24 Permissions:** `SUPER_ADMIN`, `CHAIRMAN`, `SECRETARY`, `MEMBER`, `CITIZEN` enforced both server-side and via PostgreSQL RLS.
- **Citizen Dashboard (`/citizen`):** Personal summary, complaints, applications, notifications, and profile.
- **Admin Dashboard (`/admin`):** Permission-filtered sidebar covering overview, notices, availability, services, complaints, applications, wards, projects, contacts, suggestions (with private anti-abuse info & 1-click IP blocking for `SUPER_ADMIN`), users, immutable audit logs, and system settings.

---

## Tech Stack
- **Frontend:** Next.js 15 (App Router), TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend & Database:** Supabase Cloud (PostgreSQL, Auth, Storage, Row Level Security)
- **Validation & Security:** Zod v4, strict CSRF Origin/Referer checks, per-request nonce CSP (`src/middleware.ts`), persistent PostgreSQL rate limiting & lockouts (Upstash Redis optional), magic-byte file upload validation, honeypot bot trap, duplicate spam filter, IP blocking, and immutable `audit_logs`
- **Deployment:** Vercel + Supabase Cloud

---

## Project Structure

```text
├── docs/                  # API, Auth, Privacy, Security, Supabase & Vercel guides
├── public/images/hero/    # Drop 1600x700 banner slideshow images here (auto-detected)
├── supabase/
│   ├── migrations/        # SQL migrations 0001–0012 (schema, RLS, grants, hardening)
│   ├── seed.sql           # Roles, permissions, 9 wards, placeholder services & 999/333/109
│   └── setup-all.sql      # Combined single-paste setup script
└── src/
    ├── app/
    │   ├── (public)/      # Public Bangla-first citizen pages
    │   ├── (auth)/        # /login, /register, /forgot-password
    │   ├── (citizen)/     # /citizen dashboard
    │   ├── (admin)/       # /admin RBAC-protected dashboards
    │   └── api/v1/        # Versioned REST API (Web + future Android app)
    ├── components/        # Reusable UI, layout, forms, slideshow, theme toggle
    ├── lib/               # Supabase clients, auth/RBAC, i18n, validation, security
    ├── server/services/   # Pure domain services decoupled from React UI
    └── middleware.ts      # Edge session refresh, stale cookie cleanup & nonce CSP
```

---

## Local Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
```bash
cp .env.example .env.local
openssl rand -hex 32   # Paste into TRACKING_HASH_SECRET
```
Fill in your Supabase project credentials in `.env.local` (never commit `.env.local` or expose `SUPABASE_SERVICE_ROLE_KEY` with `NEXT_PUBLIC_`).

### 3. Set Up Supabase Database
Run [supabase/setup-all.sql](supabase/setup-all.sql) (or migrations `0001`–`0012` + `seed.sql` in order) in **Supabase Dashboard → SQL Editor**. See [docs/supabase-setup.md](docs/supabase-setup.md) for full steps, Storage buckets, and promoting the first `SUPER_ADMIN`.

### 4. Run & Verify
```bash
npm run dev        # http://localhost:3000
npm run typecheck  # TypeScript check
npm run lint       # ESLint check
npm run build      # Production build
```

Check `http://localhost:3000/api/v1/health` to confirm `"supabaseConfigured": true`.

---

## Documentation
- [API v1 Reference (Android / Expo Ready)](docs/api-v1.md)
- [Authentication Flows](docs/auth-flows.md)
- [Supabase Setup Guide](docs/supabase-setup.md)
- [Security Hardening Report](docs/security-hardening.md)
- [Data Protection, Retention & Deletion Policy](docs/data-retention-policy.md)
- [Vercel Deployment Checklist](docs/deployment-vercel.md)

---

## Legal & Transparency Notice
This platform does **not** connect to unauthorized government databases or claim to officially issue government certificates without required authorization. Official fees, processing times, representative contact details, and project budgets remain clearly marked as unverified until officially approved by Kaijuri Union Parishad.
