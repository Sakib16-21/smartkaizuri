# Data Protection, Retention & Deletion Policy

## 1. Scope & Legal Boundaries
- Designed for **Kaizuri Union Parishad, Shahzadpur, Sirajganj, Bangladesh**.
- No unauthorized integration with government identity databases (BDRIS/NID/Porichoy).
- No claim of issuing official government certificates online without formal authorization.

## 2. Personal Data Minimization
- Public pages never expose phone numbers (unless explicitly approved public), NID numbers, private addresses, or complainant identities.
- Guest complaint tracking uses `POST /api/v1/complaints/track` with a non-sequential tracking number (`KJ-YYYY-XXXXXX`) and HMAC-SHA256 verified last-4 phone digits. Only sanitized status notes are returned.
- Unverified budgets and fees remain hidden or clearly flagged as unverified placeholder data.

## 3. Retention & Account Deletion
- Operational content uses soft deletion (`deleted_at`) for recoverability and administrative accountability.
- `audit_logs` is append-only (immutable) and stores non-secret action metadata for security review.
- When a verified citizen submits an account deletion request:
  1. Mark `profiles.deletion_requested_at = now()` and `is_active = false`.
  2. Anonymize personal contact fields (`full_name_bn`, `phone`, `avatar_path`) while preserving anonymous aggregate complaint/service counts and immutable audit logs as required for local government record-keeping.
  3. Delete associated `device_tokens` and private expired attachments where legally permissible.
