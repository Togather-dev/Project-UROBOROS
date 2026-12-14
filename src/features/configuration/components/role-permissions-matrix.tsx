import { Fragment } from "react"

import { Checkbox } from "@/components/ui/checkbox"
import { ROLE_LABELS } from "@/constants/roles"
import {
  PermissionLock,
  type PermissionViewProps,
} from "@/features/configuration/components/permission-view"
import {
  enabledCount,
  isPermissionLocked,
  moduleLabel,
} from "@/features/configuration/utils"
import { cn } from "@/lib/utils"

const CELL = "border-t border-brand-outline"

/**
 * Every role side by side, for wide screens. Plain table markup: the shadcn
 * Table's padded, scrolling wrapper would stop the header from sticking.
 */
export function RolePermissionsMatrix({
  roles,
  modules,
  valueFor,
  isDirty,
  onToggle,
  disabled,
}: PermissionViewProps) {
  const total = modules.reduce(
    (sum, module) => sum + module.permissions.length,
    0
  )

  return (
    <div className="rounded-2xl border border-brand-outline bg-white shadow-card">
      <table className="w-full border-separate border-spacing-0 text-sm [&>tbody>tr:last-child>:first-child]:rounded-bl-2xl [&>tbody>tr:last-child>:last-child]:rounded-br-2xl">
        <thead>
          <tr>
            <th
              scope="col"
              className="sticky top-0 z-10 rounded-tl-2xl bg-brand-surface px-4 py-3 text-left font-semibold text-primary"
            >
              Permission
            </th>
            {roles.map((role) => (
              <th
                key={role}
                scope="col"
                className="sticky top-0 z-10 w-32 bg-brand-surface px-2 py-3 text-center last:rounded-tr-2xl"
              >
                <span className="block font-semibold text-primary">
                  {ROLE_LABELS[role]}
                </span>
                <span className="block text-xs font-normal text-muted-foreground">
                  {enabledCount(modules, role, valueFor)} of {total} on
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {modules.map(({ module, permissions }) => (
            <Fragment key={module}>
              <tr>
                <th
                  scope="colgroup"
                  colSpan={roles.length + 1}
                  className={cn(
                    CELL,
                    "bg-brand-surface/50 px-4 pt-4 pb-2 text-left text-xs font-semibold tracking-wide text-primary/70 uppercase"
                  )}
                >
                  {moduleLabel(module)}
                </th>
              </tr>
              {permissions.map((permission) => {
                const locked = isPermissionLocked(permission)
                const key = permission.permission_key
                return (
                  <tr
                    key={key}
                    className="transition-colors hover:bg-brand-surface/40"
                  >
                    <th
                      scope="row"
                      className={cn(CELL, "px-4 py-3 text-left font-normal")}
                    >
                      <span className="flex items-center gap-1 font-medium text-primary">
                        {permission.name}
                        {locked && <PermissionLock />}
                      </span>
                      {permission.description && (
                        <span className="mt-0.5 block max-w-md text-sm text-muted-foreground">
                          {permission.description}
                        </span>
                      )}
                    </th>
                    {roles.map((role) => {
                      const dirty = isDirty(role, key)
                      return (
                        <td
                          key={role}
                          className={cn(
                            CELL,
                            "p-1 text-center",
                            dirty && "bg-amber-50"
                          )}
                        >
                          {/* The whole cell toggles, not just the box. */}
                          <label
                            className={cn(
                              "inline-flex size-11 items-center justify-center rounded-xl",
                              locked || disabled
                                ? "cursor-not-allowed"
                                : "cursor-pointer hover:bg-brand-tint",
                              dirty && "ring-1 ring-amber-300"
                            )}
                          >
                            <Checkbox
                              checked={valueFor(role, key)}
                              disabled={locked || disabled}
                              onCheckedChange={(checked) =>
                                onToggle(permission, role, checked === true)
                              }
                              aria-label={`${permission.name} for ${ROLE_LABELS[role]}`}
                            />
                          </label>
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  )
}
