# Smart Kaizuri REST API Reference (`/api/v1`)

Designed to power both the Next.js web application and a future **React Native + Expo Android app** without changing backend logic.

## Standard Response Envelope
Every endpoint returns JSON matching:

```json
{
  "success": true,
  "data": {},
  "error": null,
  "meta": {
    "apiVersion": "v1",
    "requestId": "req_xxxxxxxxxxxx",
    "page": 1,
    "limit": 20,
    "total": 42,
    "hasNextPage": true
  }
}
```

Errors set `success: false`, `data: null`, and include:
- `error.code`: machine-readable constant (`UNAUTHORIZED`, `FORBIDDEN`, `VALIDATION_ERROR`, `NOT_FOUND`, `RATE_LIMITED`, `UPLOAD_INVALID`, `CSRF_ORIGIN_DENIED`, `INTERNAL_ERROR`)
- `error.message_bn`: villager-friendly Bangla message
- `error.message_en`: English diagnostic message

## Public Endpoints (No Auth Required)
| Method | Path | Query / Body | Description |
|---|---|---|---|
| `GET` | `/api/v1/health` | — | Health check & config status |
| `GET` | `/api/v1/notices` | `?category=&q=&important=&archived=&page=&limit=` | Published notices (paginated) |
| `GET` | `/api/v1/notices/:id` | — | Single notice + attachments |
| `GET` | `/api/v1/services` | `?category=&q=` | Citizen service directory |
| `GET` | `/api/v1/services/:slug` | — | Service checklist, fee & procedure |
| `GET` | `/api/v1/availability` | — | Latest manually reported status |
| `GET` | `/api/v1/wards` | — | All 9 wards |
| `GET` | `/api/v1/wards/:wardNumber` | `1..9` | Rep, villages, institutions, projects |
| `GET` | `/api/v1/projects` | `?status=&ward_id=&category=` | Projects (unverified budget masked to `null`) |
| `GET` | `/api/v1/projects/:id` | — | Project details |
| `GET` | `/api/v1/contacts` | — | Verified public emergency contacts |
| `POST` | `/api/v1/complaints` | JSON (`complaintCreateSchema`) | Submit complaint (guest or logged-in). Rate-limited: `5 / 15m` |
| `POST` | `/api/v1/complaints/track` | `{ tracking_number, phone_last4 }` | Sanitized status timeline (no PII). Rate-limited: `10 / 15m` |

## Authenticated Citizen Endpoints (Cookie SSR or `Authorization: Bearer <jwt>`)
| Method | Path | Description |
|---|---|---|
| `GET` / `PATCH` | `/api/v1/auth/me` | Get or update own profile & permissions |
| `POST` | `/api/v1/auth/device-token` | Register Expo/FCM push token (future Android app) |
| `GET` | `/api/v1/complaints` | List current citizen's own complaints |
| `GET` | `/api/v1/complaints/:trackingId` | View own complaint (staff per RBAC) |
| `GET` / `POST` | `/api/v1/applications` | List own applications / submit where online enabled |
| `GET` | `/api/v1/applications/:id` | Single application + status history |
| `GET` | `/api/v1/notifications` | Citizen notifications (paginated) |
| `PATCH` | `/api/v1/notifications/:id/read` | Mark notification as read |
| `POST` | `/api/v1/uploads` | Multipart upload validated by extension, MIME, size & magic bytes |

## Protected Official / Admin Endpoints
| Method | Path | Required Permission |
|---|---|---|
| `GET` | `/api/v1/admin/overview` | `dashboard.view` |
| `GET` / `POST` | `/api/v1/admin/notices` | `notices.read_all` / `notices.create` |
| `PATCH` / `DELETE` | `/api/v1/admin/notices/:id` | `notices.edit` / `notices.publish` |
| `PATCH` | `/api/v1/admin/availability` | `availability.update_own` or `availability.update_any` |
| `PATCH` | `/api/v1/admin/services/:id` | `services.manage` |
| `GET` | `/api/v1/admin/complaints` | `complaints.view_all` or `complaints.view_assigned` |
| `PATCH` | `/api/v1/admin/complaints/:id` | `complaints.assign` / `update_all` / `update_assigned` |
| `GET` | `/api/v1/admin/applications` | `applications.view_all` or `applications.manage` |
| `PATCH` | `/api/v1/admin/applications/:id` | `applications.manage` |
| `PATCH` | `/api/v1/admin/wards/:id` | `wards.manage` |
| `POST` | `/api/v1/admin/projects` | `projects.manage` |
| `PATCH` | `/api/v1/admin/projects/:id` | `projects.manage` |
| `POST` | `/api/v1/admin/contacts` | `contacts.manage` |
| `GET` / `PATCH` | `/api/v1/admin/users` | `users.manage` (`SUPER_ADMIN`) |
| `GET` | `/api/v1/admin/audit-logs` | `audit.view` (`SUPER_ADMIN`) |
| `GET` / `PATCH` | `/api/v1/admin/settings` | `settings.manage` (`SUPER_ADMIN`) |
