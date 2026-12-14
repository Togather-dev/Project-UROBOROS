import { Icon } from "@iconify/react"

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type { UserRole } from "@/constants/roles"
import type { RolePermission } from "@/features/configuration/types/configuration.types"
import type { PermissionModule } from "@/features/configuration/utils"

/** What the matrix and the per-role list both draw from. */
export type PermissionViewProps = {
  roles: UserRole[]
  modules: PermissionModule[]
  /** The draft value if edited, else the saved one. */
  valueFor: (role: UserRole, key: string) => boolean
  isDirty: (role: UserRole, key: string) => boolean
  onToggle: (permission: RolePermission, role: UserRole, value: boolean) => void
  disabled: boolean
}

/** The lock beside a permission nobody can change, with why. */
export function PermissionLock() {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            aria-label="Protected permission"
            className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          />
        }
      >
        <Icon icon="mingcute:lock-line" className="size-4" />
      </TooltipTrigger>
      <TooltipContent>
        This permission is protected and can't be changed.
      </TooltipContent>
    </Tooltip>
  )
}
