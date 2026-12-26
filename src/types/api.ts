export type RoleCode =
  | "SUPER_ADMIN"
  | "CHAIRMAN"
  | "SECRETARY"
  | "MEMBER"
  | "CITIZEN";

export type Locale = "bn" | "en";

export type AvailabilityStatus =
  | "PRESENT"
  | "ABSENT"
  | "OUT_OF_OFFICE"
  | "ON_LEAVE"
  | "OFFICE_CLOSED";

export type ComplaintStatus =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "REJECTED";

export type ApplicationStatus =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "DOCUMENTS_NEEDED"
  | "APPROVED"
  | "READY_FOR_COLLECTION"
  | "REJECTED"
  | "CANCELLED";

export type NoticeStatus = "DRAFT" | "PENDING_APPROVAL" | "PUBLISHED" | "ARCHIVED";

export type ProjectStatus = "PLANNED" | "ONGOING" | "COMPLETED" | "SUSPENDED";

export interface AuthUserContext {
  id: string;
  email: string | null;
  role: RoleCode;
  roleNameBn: string;
  wardId: string | null;
  fullNameBn: string;
  fullNameEn: string | null;
  phone: string | null;
  designationBn: string | null;
  preferredLocale: Locale;
  isActive: boolean;
  permissions: string[];
  authMethod: "cookie" | "bearer";
}

export interface ApiMeta {
  apiVersion: "v1";
  requestId: string;
  page?: number;
  limit?: number;
  total?: number;
  hasNextPage?: boolean;
}

export interface ApiErrorBody {
  code: string;
  message_bn: string;
  message_en: string;
  details?: unknown;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: ApiErrorBody | null;
  meta: ApiMeta;
}
