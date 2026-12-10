import { useAuth } from "@/features/auth/hooks/use-auth"
import { useAnnouncementScope } from "@/features/announcements/context/announcement-scope"
import { PERMISSIONS } from "@/features/permissions/constants"
import { usePermissionChecker } from "@/features/permissions/hooks/use-permissions"
import { useUser } from "@/hooks/useUser"

/**
 * UI mirrors of the server's announcement rules (RLS +
 * `private.can_manage_announcement`). They only decide which controls show;
 * the database is the real gate.
 */
export function useCanPostAnnouncement() {
  const scope = useAnnouncementScope()
  const canPostParish = usePermissionChecker().can(
    PERMISSIONS.createAnnouncements
  )
  // Group posts follow the group's switch; the announcements.* keys don't apply.
  return scope.kind === "group" ? scope.canPost : canPostParish
}

/**
 * Authors can always edit and delete their own posts.
 * - Parish feed: managing someone else's needs the update/delete key plus the
 *   admin role; pinning needs `announcements.update` and admin.
 * - Group feed: the group's "Manage announcements" switch covers all three.
 */
export function useAnnouncementPermissions(authorId: string | null) {
  const { user } = useAuth()
  const { data: profile } = useUser()
  const { can } = usePermissionChecker()
  const scope = useAnnouncementScope()

  const isAuthor = Boolean(user && authorId && user.id === authorId)

  if (scope.kind === "group") {
    return {
      canEdit: isAuthor || scope.canManage,
      canDelete: isAuthor || scope.canManage,
      canPin: scope.canManage,
    }
  }

  const isAdmin = profile?.role === "admin"
  return {
    canEdit: isAuthor || (isAdmin && can(PERMISSIONS.updateAnnouncements)),
    canDelete: isAuthor || (isAdmin && can(PERMISSIONS.deleteAnnouncements)),
    canPin: isAdmin && can(PERMISSIONS.updateAnnouncements),
  }
}

/**
 * Comment edit/delete: the author, anyone with the parish-wide moderation key,
 * or (in a group feed) the group's "Moderate comments" switch.
 */
export function useCommentPermissions() {
  const { user } = useAuth()
  const { can } = usePermissionChecker()
  const scope = useAnnouncementScope()
  const canModerate =
    can(PERMISSIONS.moderateComments) ||
    (scope.kind === "group" && scope.canModerateComments)

  return (authorId: string | null) =>
    canModerate || Boolean(user && authorId === user.id)
}
