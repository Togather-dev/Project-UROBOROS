import { useEffect, useState } from "react"
import { useQueries } from "@tanstack/react-query"

import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { Skeleton } from "@/components/ui/skeleton"
import { ROLE_LABELS, USER_ROLES, type UserRole } from "@/constants/roles"
import { LoadError } from "@/features/configuration/components/load-error"
import { PermissionAuditLog } from "@/features/configuration/components/permission-audit-log"
import { PermissionSaveBar } from "@/features/configuration/components/permission-save-bar"
import type { PermissionViewProps } from "@/features/configuration/components/permission-view"
import { RolePermissionsList } from "@/features/configuration/components/role-permissions-list"
import { RolePermissionsMatrix } from "@/features/configuration/components/role-permissions-matrix"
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
} from "@/features/configuration/utils"
import { PERMISSIONS } from "@/features/permissions/constants"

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
        <Skeleton className="h-16 w-full rounded-2xl" />
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-14 w-full rounded-xl" />
        ))}
      </div>
    )
  }

  const failed = results.find((result) => result.isError)
  if (failed) {
    return (
      <LoadError
        title="Couldn't load permissions"
        onRetry={() =>
          results.forEach((result) => result.isError && result.refetch())
        }
      />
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

  const viewProps: PermissionViewProps = {
    roles: MATRIX_ROLES,
    modules,
    valueFor,
    isDirty,
    onToggle: toggle,
    disabled: saveMutation.isPending,
  }

  const save = () =>
    saveMutation.mutate(draft, { onSettled: () => setConfirmOpen(false) })

  // Turning off role management for admins can lock everyone out of it.
  const onSaveClick = () => {
    if (draft.admin?.[PERMISSIONS.manageRoles] === false) setConfirmOpen(true)
    else save()
  }

  return (
    <div className="flex flex-col gap-6">
      {/* The matrix needs room for every role; narrower, one role at a time. */}
      <div className="@container">
        <div className="hidden @2xl:block">
          <RolePermissionsMatrix {...viewProps} />
        </div>
        <div className="@2xl:hidden">
          <RolePermissionsList {...viewProps} />
        </div>
      </div>

      <PermissionAuditLog />

      <PermissionSaveBar
        changeCount={changeCount}
        caption={`For ${dirtyRoles.map((role) => ROLE_LABELS[role]).join(", ")}`}
        isSaving={saveMutation.isPending}
        onDiscard={() => setDraft({})}
        onSave={onSaveClick}
      />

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
