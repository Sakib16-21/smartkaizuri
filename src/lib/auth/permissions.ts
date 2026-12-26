import type { RoleCode } from "@/types/api";

export const PERMISSIONS = {
  DASHBOARD_VIEW: "dashboard.view",
  NOTICES_READ_ALL: "notices.read_all",
  NOTICES_CREATE: "notices.create",
  NOTICES_CREATE_WARD: "notices.create_ward",
  NOTICES_EDIT: "notices.edit",
  NOTICES_PUBLISH: "notices.publish",
  AVAILABILITY_UPDATE_OWN: "availability.update_own",
  AVAILABILITY_UPDATE_ANY: "availability.update_any",
  SERVICES_MANAGE: "services.manage",
  COMPLAINTS_VIEW_ALL: "complaints.view_all",
  COMPLAINTS_VIEW_ASSIGNED: "complaints.view_assigned",
  COMPLAINTS_ASSIGN: "complaints.assign",
  COMPLAINTS_UPDATE_ALL: "complaints.update_all",
  COMPLAINTS_UPDATE_ASSIGNED: "complaints.update_assigned",
  APPLICATIONS_VIEW_ALL: "applications.view_all",
  APPLICATIONS_MANAGE: "applications.manage",
  WARDS_MANAGE: "wards.manage",
  WARDS_EDIT_ASSIGNED: "wards.edit_assigned",
  PROJECTS_MANAGE: "projects.manage",
  CONTACTS_MANAGE: "contacts.manage",
  USERS_VIEW_DIRECTORY: "users.view_directory",
  USERS_MANAGE: "users.manage",
  AUDIT_VIEW: "audit.view",
  SETTINGS_MANAGE: "settings.manage",
} as const;

export type PermissionCode = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const STAFF_ROLES: readonly RoleCode[] = [
  "SUPER_ADMIN",
  "CHAIRMAN",
  "SECRETARY",
  "MEMBER",
];

export function isStaffRole(role: RoleCode): boolean {
  return STAFF_ROLES.includes(role);
}
