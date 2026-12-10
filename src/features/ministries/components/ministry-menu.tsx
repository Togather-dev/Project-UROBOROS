import {
  ActionMenu,
  ActionMenuItem,
} from "@/features/ministries/components/action-menu"
import type { MinistryAction } from "@/features/ministries/hooks/use-ministry-dialogs"
import {
  useCanAdministerMinistries,
  useCanManageMinistry,
} from "@/features/ministries/hooks/use-ministry-access"
import type { Ministry } from "@/features/ministries/types/ministry.types"

interface MinistryMenuProps {
  ministry: Ministry
  onAction: (action: MinistryAction, ministry: Ministry) => void
  className?: string
}

/**
 * A ministry's settings (gear) menu. Coordinators can add groups; holders of
 * "Create and manage ministries" also edit and delete it.
 */
export function MinistryMenu({
  ministry,
  onAction,
  className,
}: MinistryMenuProps) {
  const canManage = useCanManageMinistry(ministry.id)
  const canAdminister = useCanAdministerMinistries()

  if (!canManage && !canAdminister) return null

  return (
    <ActionMenu
      trigger="settings"
      label={`Manage ${ministry.ministry_name}`}
      title="Manage ministry"
      className={className}
    >
      {canManage && (
        <ActionMenuItem
          icon="mingcute:add-circle-line"
          title="New group"
          description="Create a group in this ministry"
          onClick={() => onAction("create-group", ministry)}
        />
      )}
      {canAdminister && (
        <>
          <ActionMenuItem
            icon="mingcute:edit-2-line"
            title="Edit ministry"
            description="Name, image, description and coordinators"
            onClick={() => onAction("edit", ministry)}
          />
          <ActionMenuItem
            icon="mingcute:delete-2-line"
            title="Delete ministry…"
            description="Removes its groups, members and posts"
            destructive
            onClick={() => onAction("delete", ministry)}
          />
        </>
      )}
    </ActionMenu>
  )
}
