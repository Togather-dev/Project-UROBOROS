import { useAuth } from "@/features/auth/hooks/use-auth"
import { PERMISSIONS } from "@/features/permissions/constants"
import { usePermissionChecker } from "@/features/permissions/hooks/use-permissions"
import { useUser } from "@/hooks/useUser"

/**
 * UI mirrors of the server's announcement rules (RLS +
 * `private.can_manage_announcement`). They only decide which controls show;
 * the database is the real gate.
 */
export function useCanPostAnnouncement() {
  return usePermissionChecker().can(PERMISSIONS.createAnnouncements)
}

/**
 * Parish feed rules: authors can always edit and delete their own posts.
 * Managing someone else's needs the update/delete key plus the admin role.
 * Pinning needs `announcements.update` and admin.
 */
export function useAnnouncementPermissions(authorId: string | null) {
  const { user } = useAuth()
  const { data: profile } = useUser()
  const { can } = usePermissionChecker()

  const isAuthor = Boolean(user && authorId && user.id === authorId)
  const isAdmin = profile?.role === "admin"

  return {
    canEdit: isAuthor || (isAdmin && can(PERMISSIONS.updateAnnouncements)),
    canDelete: isAuthor || (isAdmin && can(PERMISSIONS.deleteAnnouncements)),
    canPin: isAdmin && can(PERMISSIONS.updateAnnouncements),
  }
}

/** Comment edit/delete: the author, or anyone who can moderate comments. */
export function useCommentPermissions() {
  const { user } = useAuth()
  const { can } = usePermissionChecker()
  const canModerate = can(PERMISSIONS.moderateComments)

  return (authorId: string | null) =>
    canModerate || Boolean(user && authorId === user.id)
}
