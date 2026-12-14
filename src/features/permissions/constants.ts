/**
 * Permission keys the app checks by name. `public.permissions` is the source
 * of truth; this is a typo guard for `useHasPermission`.
 */
export const PERMISSIONS = {
  viewDashboard: "dashboard.view",
  manageRoles: "configuration.manage_roles",
  managePermissions: "configuration.manage_permissions",
  createAnnouncements: "announcements.create",
  updateAnnouncements: "announcements.update",
  deleteAnnouncements: "announcements.delete",
  moderateComments: "announcements.moderate_comments",
  manageMinistries: "ministries.manage",
  manageFeedback: "administration.manage_feedback",
  viewFamilies: "administration.view_families",
  createEvents: "events.create",
  manageAllEvents: "events.manage_all",
  manageAttendance: "events.manage_attendance",
  manageAllAttendance: "events.manage_all_attendance",
  exportAttendance: "events.export_attendance",
} as const

export type PermissionKey = (typeof PERMISSIONS)[keyof typeof PERMISSIONS]

/** Any of these opens the Configuration Center (admins always get it). */
export const CONFIGURATION_PERMISSIONS: readonly PermissionKey[] = [
  PERMISSIONS.managePermissions,
  PERMISSIONS.manageRoles,
  PERMISSIONS.viewFamilies,
]
