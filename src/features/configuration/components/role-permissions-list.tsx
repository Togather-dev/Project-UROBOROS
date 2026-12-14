import { useId, useState } from "react"

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ROLE_LABELS, isUserRole, type UserRole } from "@/constants/roles"
import {
  IconTile,
  ListCard,
} from "@/features/configuration/components/list-card"
import { PermissionSwitchRow } from "@/features/configuration/components/permission-switch-row"
import type { PermissionViewProps } from "@/features/configuration/components/permission-view"
import {
  enabledCount,
  isPermissionLocked,
  moduleLabel,
} from "@/features/configuration/utils"

/**
 * One role at a time with a switch per permission, as v2's Permissions tab:
 * for screens too narrow for the matrix.
 */
export function RolePermissionsList({
  roles,
  modules,
  valueFor,
  isDirty,
  onToggle,
  disabled,
}: PermissionViewProps) {
  const [role, setRole] = useState<UserRole>(roles[0])
  const pickerId = useId()
  const total = modules.reduce(
    (sum, module) => sum + module.permissions.length,
    0
  )
  const roleItems = roles.map((value) => ({
    value,
    label: ROLE_LABELS[value],
  }))

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3 rounded-2xl border border-brand-outline bg-white p-4 shadow-card">
        <IconTile icon="mingcute:shield-line" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <label
            htmlFor={pickerId}
            className="text-sm font-medium text-primary"
          >
            Permissions for
          </label>
          <span className="text-sm text-muted-foreground">
            {enabledCount(modules, role, valueFor)} of {total} on
          </span>
        </div>
        <Select
          items={roleItems}
          value={role}
          onValueChange={(value) => isUserRole(value) && setRole(value)}
        >
          <SelectTrigger id={pickerId} className="h-10 w-36 text-primary">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {roleItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      {modules.map(({ module, permissions }) => (
        <section key={module} className="flex flex-col gap-2">
          <h3 className="px-1 text-sm font-semibold tracking-wide text-primary/70 uppercase">
            {moduleLabel(module)}
          </h3>
          <ListCard>
            {permissions.map((permission) => {
              const key = permission.permission_key
              return (
                <PermissionSwitchRow
                  key={key}
                  name={permission.name}
                  description={permission.description}
                  value={valueFor(role, key)}
                  locked={isPermissionLocked(permission)}
                  dirty={isDirty(role, key)}
                  disabled={disabled}
                  onChange={(value) => onToggle(permission, role, value)}
                />
              )
            })}
          </ListCard>
        </section>
      ))}
    </div>
  )
}
