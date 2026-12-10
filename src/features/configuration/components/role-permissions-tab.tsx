import { Fragment, useEffect, useState } from "react"
import { useQueries } from "@tanstack/react-query"
import { Icon } from "@iconify/react"

import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { ROLE_LABELS, USER_ROLES, type UserRole } from "@/constants/roles"
import { PermissionAuditLog } from "@/features/configuration/components/permission-audit-log"
import { configurationKeys } from "@/features/configuration/hooks/configuration-keys"
import { useSaveRolePermissions } from "@/features/configuration/hooks/use-role-permissions"
import { getRolePermissions } from "@/features/configuration/services/role-permissions.service"
import type {
  PermissionDraft,
  RolePermission,
} from "@/features/configuration/types/configuration.types"
import {
  applyToggle,
  countDraftChanges,
  groupByModule,
  isPermissionLocked,
  moduleLabel,
} from "@/features/configuration/utils"
import { PERMISSIONS } from "@/features/permissions/constants"
import { cn } from "@/lib/utils"

/** Admins first: the column people look at most. */
const MATRIX_ROLES: UserRole[] = [...USER_ROLES].reverse()

export function RolePermissionsTab() {
  const results = useQueries({
    queries: MATRIX_ROLES.map((role) => ({
      queryKey: configurationKeys.rolePermissions(role),
      queryFn: () => getRolePermissions(role),
    })),
  })
  const [draft, setDraft] = useState<PermissionDraft>({})
  const [confirmOpen, setConfirmOpen] = useState(false)

  const saveMutation = useSaveRolePermissions({
    onRoleSaved: (role) =>
      setDraft((previous) => {
        const next = { ...previous }
        delete next[role]
        return next
      }),
  })

  const changeCount = countDraftChanges(draft)
  const dirtyRoles = MATRIX_ROLES.filter((role) => draft[role])

  // Warn before leaving the page with unsaved changes.
  useEffect(() => {
    if (changeCount === 0) return
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener("beforeunload", onBeforeUnload)
    return () => window.removeEventListener("beforeunload", onBeforeUnload)
  }, [changeCount])

  if (results.some((result) => result.isLoading)) {
    return (
      <div className="flex flex-col gap-2">
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    )
  }

  const failed = results.find((result) => result.isError)
  if (failed) {
    return (
      <p className="rounded-xl border p-8 text-center text-sm text-destructive">
        Unable to load permissions. {failed.error?.message}
      </p>
    )
  }

  // Every role lists the same permissions; values differ per role.
  const serverValues = new Map<UserRole, Map<string, boolean>>()
  MATRIX_ROLES.forEach((role, index) => {
    serverValues.set(
      role,
      new Map(
        (results[index].data ?? []).map((row) => [
          row.permission_key,
          row.is_enabled,
        ])
      )
    )
  })
  const modules = groupByModule(results[0].data ?? [])

  const serverValue = (role: UserRole, key: string) =>
    serverValues.get(role)?.get(key) ?? false
  const valueFor = (role: UserRole, key: string) =>
    draft[role]?.[key] ?? serverValue(role, key)
  const isDirty = (role: UserRole, key: string) =>
    draft[role]?.[key] !== undefined

  const toggle = (permission: RolePermission, role: UserRole, value: boolean) =>
    setDraft((previous) =>
      applyToggle(
        previous,
        role,
        permission.permission_key,
        serverValue(role, permission.permission_key),
        value
      )
    )

  const save = () =>
    saveMutation.mutate(draft, { onSettled: () => setConfirmOpen(false) })

  // Turning off role management for admins can lock everyone out of it.
  const onSaveClick = () => {
    if (draft.admin?.[PERMISSIONS.manageRoles] === false) setConfirmOpen(true)
    else save()
  }

  return (
    <div className="flex flex-col gap-6">
      <Table className="min-w-160">
        <TableHeader>
          <TableRow>
            <TableHead className="rounded-l-xl">Permission</TableHead>
            {MATRIX_ROLES.map((role) => (
              <TableHead
                key={role}
                className="w-28 text-center last:rounded-r-xl"
              >
                {ROLE_LABELS[role]}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {modules.map(({ module, permissions }) => (
            <Fragment key={module}>
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={MATRIX_ROLES.length + 1}
                  className="pt-5 pb-1 text-sm font-semibold text-primary"
                >
                  {moduleLabel(module)}
                </TableCell>
              </TableRow>
              {permissions.map((permission) => {
                const locked = isPermissionLocked(permission)
                return (
                  <TableRow key={permission.permission_key}>
                    <TableCell className="rounded-l-xl whitespace-normal">
                      <div className="flex items-center gap-1.5 font-medium text-primary">
                        {permission.name}
                        {locked && (
                          <Tooltip>
                            <TooltipTrigger
                              render={
                                <span aria-label="Protected permission" />
                              }
                              className="text-muted-foreground"
                            >
                              <Icon icon="mingcute:lock-line" />
                            </TooltipTrigger>
                            <TooltipContent>
                              This permission is protected and can't be changed.
                            </TooltipContent>
                          </Tooltip>
                        )}
                      </div>
                      {permission.description && (
                        <p className="mt-0.5 max-w-md text-xs text-muted-foreground">
                          {permission.description}
                        </p>
                      )}
                    </TableCell>
                    {MATRIX_ROLES.map((role) => (
                      <TableCell
                        key={role}
                        className={cn(
                          "text-center last:rounded-r-xl",
                          isDirty(role, permission.permission_key) &&
                            "bg-amber-50"
                        )}
                      >
                        <Checkbox
                          checked={valueFor(role, permission.permission_key)}
                          disabled={locked || saveMutation.isPending}
                          onCheckedChange={(checked) =>
                            toggle(permission, role, checked === true)
                          }
                          aria-label={`${permission.name} for ${ROLE_LABELS[role]}`}
                        />
                      </TableCell>
                    ))}
                  </TableRow>
                )
              })}
            </Fragment>
          ))}
        </TableBody>
      </Table>

      <PermissionAuditLog />

      {changeCount > 0 && (
        <div className="sticky bottom-0 z-10 flex animate-in items-center gap-3 rounded-2xl border bg-card px-4 py-3 shadow-card duration-200 fade-in slide-in-from-bottom-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="size-1.5 shrink-0 rounded-full bg-amber-500" />
              <span className="text-sm font-semibold text-primary">
                {changeCount} unsaved {changeCount === 1 ? "change" : "changes"}
              </span>
            </div>
            <p className="truncate text-xs text-muted-foreground">
              For {dirtyRoles.map((role) => ROLE_LABELS[role]).join(", ")}
            </p>
          </div>
          <Button
            variant="ghost"
            disabled={saveMutation.isPending}
            onClick={() => setDraft({})}
          >
            <Icon icon="mingcute:back-2-line" />
            Discard
          </Button>
          <Button disabled={saveMutation.isPending} onClick={onSaveClick}>
            {saveMutation.isPending ? (
              <Spinner />
            ) : (
              <Icon icon="mingcute:check-line" />
            )}
            Save changes
          </Button>
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Remove role management from admins?"
        description="Admins, including you, will no longer be able to change user roles unless another role keeps this permission."
        confirmText="Save anyway"
        destructive
        isPending={saveMutation.isPending}
        onConfirm={save}
      />
    </div>
  )
}
