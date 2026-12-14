import { useState } from "react"
import { Icon } from "@iconify/react"
import { useLocation, useParams, useSearchParams } from "react-router-dom"

import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { UserAvatar } from "@/components/common/UserAvatar"
import PageLayout from "@/components/layout/page-layout"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/components/ui/toast"
import {
  ROLE_LABELS,
  USER_ROLES,
  isUserRole,
  type UserRole,
} from "@/constants/roles"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { ListCard } from "@/features/configuration/components/list-card"
import { LoadError } from "@/features/configuration/components/load-error"
import { PermissionSaveBar } from "@/features/configuration/components/permission-save-bar"
import { PermissionSwitchRow } from "@/features/configuration/components/permission-switch-row"
import { UserPermissionAuditList } from "@/features/configuration/components/user-permission-audit-list"
import { useUpdateUserRole } from "@/features/configuration/hooks/use-user-directory"
import {
  useDirectoryUser,
  useSaveUserPermissions,
  useUserPermissions,
} from "@/features/configuration/hooks/use-user-permissions"
import type {
  DirectoryUser,
  UserPermission,
  UserPermissionDraft,
} from "@/features/configuration/types/configuration.types"
import {
  applyReset,
  applySwitchChange,
  countPersonalSettings,
  effectiveValue,
  groupByModule,
  moduleLabel,
  personalSetting,
  resetAllDraft,
} from "@/features/configuration/utils"
import { PERMISSIONS } from "@/features/permissions/constants"
import { usePermissionChecker } from "@/features/permissions/hooks/use-permissions"
import { useLeaveGuard } from "@/hooks/use-leave-guard"
import { fullName } from "@/lib/format"

const BACK = { to: "/configuration?tab=users", label: "Back to users" }

const roleItems = USER_ROLES.map((role) => ({
  value: role,
  label: ROLE_LABELS[role],
}))

/** What the Users list hands over, so the page doesn't wait to say who it's about. */
export type UserPermissionsLocationState = { user?: DirectoryUser }

/**
 * Configuration › Users › one user, as v2's user permissions screen: their
 * role, then one switch per permission. A switch flipped away from the role is
 * set just for this user; flipping it back, or Reset, follows the role again.
 */
export default function UserPermissionsPage() {
  const { userId = "" } = useParams()
  const location = useLocation()
  const { can, isLoading: isPermissionsLoading } = usePermissionChecker()
  const canManagePermissions = can(PERMISSIONS.managePermissions)

  const passed = (location.state as UserPermissionsLocationState | null)?.user
  const fromList = passed?.id === userId ? passed : undefined
  const directory = useDirectoryUser(userId, canManagePermissions && !fromList)
  const user = fromList ?? directory.data

  const content = isPermissionsLoading ? (
    <PageSkeleton />
  ) : !canManagePermissions ? (
    <Notice
      icon="mingcute:lock-line"
      title="No access"
      description="You don't have permission to change a user's permissions. Ask an admin if you need access."
    />
  ) : user ? (
    <UserPermissionsEditor key={user.id} user={user} />
  ) : directory.isLoading ? (
    <PageSkeleton />
  ) : directory.isError ? (
    <LoadError
      title="Couldn't load this user"
      onRetry={() => directory.refetch()}
    />
  ) : (
    <Notice
      icon="mingcute:user-search-line"
      title="User not found"
      description="Open them from the Users list instead."
    />
  )

  return (
    <PageLayout title="User Permissions" back={BACK}>
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        {content}
      </div>
    </PageLayout>
  )
}

function UserPermissionsEditor({ user }: { user: DirectoryUser }) {
  const { user: me } = useAuth()
  const { can } = usePermissionChecker()
  const canManageRoles = can(PERMISSIONS.manageRoles)
  const [searchParams, setSearchParams] = useSearchParams()
  const view =
    searchParams.get("view") === "history" ? "history" : "permissions"

  // The Users list's copy goes stale once the role is changed here.
  const [role, setRole] = useState<UserRole>(user.role)
  const [draft, setDraft] = useState<UserPermissionDraft>({})
  const [pendingRole, setPendingRole] = useState<UserRole | null>(null)
  const [confirmSelfSave, setConfirmSelfSave] = useState(false)

  const { data, isLoading, isError, refetch } = useUserPermissions(user.id)
  const save = useSaveUserPermissions()
  const updateRole = useUpdateUserRole()

  const name = fullName(user)
  const isSelf = user.id === me?.id
  const roleLabel = ROLE_LABELS[role]
  const rows = data ?? []
  const modules = groupByModule(rows)
  const changeCount = Object.keys(draft).length
  const personalCount = countPersonalSettings(rows, draft)
  const enabled = rows.filter((row) => effectiveValue(row, draft)).length

  const guard = useLeaveGuard(changeCount > 0 && !save.isPending, {
    title: "Discard changes?",
    description: `You have ${changeCount} unsaved permission ${changeCount === 1 ? "change" : "changes"} for ${name}.`,
    confirmText: "Discard",
  })

  const setView = (next: string) =>
    setSearchParams(
      (params) => {
        if (next === "history") params.set("view", "history")
        else params.delete("view")
        return params
      },
      { replace: true }
    )

  const commitSave = () =>
    save.mutate(
      { userId: user.id, changes: draft },
      {
        onSuccess: () => setDraft({}),
        onSettled: () => setConfirmSelfSave(false),
      }
    )

  // Turning this key off for yourself closes this page for good.
  const losesThisPage = rows.some(
    (row) =>
      row.permission_key === PERMISSIONS.managePermissions &&
      row.permission_key in draft &&
      !effectiveValue(row, draft)
  )

  const onSave = () => (isSelf ? setConfirmSelfSave(true) : commitSave())

  const onRolePicked = (next: UserRole) => {
    if (next === role) return
    if (changeCount > 0) {
      toast.add({
        title: "Save your changes first",
        description:
          "Save or discard your permission changes before changing the role.",
        type: "warning",
      })
      return
    }
    setPendingRole(next)
  }

  const savedPersonalCount = countPersonalSettings(rows)
  const roleChangeDescription = pendingRole
    ? (isSelf
        ? `Change your own role to ${ROLE_LABELS[pendingRole]}? You may lose access to this page and other admin features.`
        : `Change ${name}'s role to ${ROLE_LABELS[pendingRole]}?`) +
      (savedPersonalCount > 0
        ? ` The ${savedPersonalCount} ${savedPersonalCount === 1 ? "permission" : "permissions"} set just for ${isSelf ? "you" : name} will go back to the ${ROLE_LABELS[pendingRole]} settings.`
        : "")
    : ""

  return (
    <>
      <section className="flex flex-wrap items-center gap-4 rounded-2xl border border-brand-outline bg-white p-4 shadow-card">
        <UserAvatar person={user} size="lg" />
        <div className="flex min-w-40 flex-1 flex-col gap-0.5">
          <h2 className="flex flex-wrap items-center gap-1.5 text-lg font-semibold text-primary">
            {name}
            {isSelf && <Badge variant="secondary">You</Badge>}
          </h2>
          <p className="text-sm text-muted-foreground">
            {isLoading
              ? "Loading permissions…"
              : `${enabled} of ${rows.length} permissions on`}
          </p>
        </div>
        {canManageRoles ? (
          <Select
            items={roleItems}
            value={role}
            onValueChange={(value) => isUserRole(value) && onRolePicked(value)}
            disabled={updateRole.isPending || save.isPending}
          >
            <SelectTrigger
              className="h-10 w-full text-primary sm:w-40"
              aria-label={`Role for ${name}`}
            >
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
        ) : (
          <Badge variant="outline" className="h-8 px-3 text-sm">
            {roleLabel}
          </Badge>
        )}
      </section>

      {personalCount > 0 && (
        <section className="flex flex-wrap items-center gap-3 rounded-2xl border border-brand-outline bg-brand-surface p-4">
          <Icon
            icon="mingcute:user-star-line"
            className="size-5 shrink-0 text-primary"
            aria-hidden="true"
          />
          <p className="min-w-40 flex-1 text-sm text-primary">
            {personalCount}{" "}
            {personalCount === 1 ? "permission is" : "permissions are"} set just
            for {isSelf ? "you" : name}. The rest follow the {roleLabel} role.
          </p>
          <Button
            variant="outline"
            disabled={save.isPending}
            onClick={() => setDraft(resetAllDraft(rows))}
            aria-label={`Reset all of ${name}'s permissions to the ${roleLabel} settings`}
          >
            <Icon icon="mingcute:refresh-2-line" />
            Reset all
          </Button>
        </section>
      )}

      <Tabs value={view} onValueChange={setView} className="gap-6">
        <TabsList className="bg-white group-data-horizontal/tabs:h-11">
          <TabsTrigger value="permissions" className="px-3.5">
            <Icon icon="mingcute:shield-line" aria-hidden="true" />
            Permissions
          </TabsTrigger>
          <TabsTrigger value="history" className="px-3.5">
            <Icon icon="mingcute:history-line" aria-hidden="true" />
            History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="permissions" className="flex flex-col gap-6">
          {isLoading ? (
            <div className="flex flex-col gap-2">
              {Array.from({ length: 6 }, (_, i) => (
                <Skeleton key={i} className="h-16 w-full rounded-xl" />
              ))}
            </div>
          ) : isError ? (
            <LoadError
              title="Couldn't load permissions"
              onRetry={() => refetch()}
            />
          ) : (
            modules.map(({ module, permissions }) => (
              <section key={module} className="flex flex-col gap-2">
                <h3 className="px-1 text-sm font-semibold tracking-wide text-primary/70 uppercase">
                  {moduleLabel(module)}
                </h3>
                <ListCard>
                  {permissions.map((permission) => (
                    <PermissionSwitchRow
                      key={permission.permission_key}
                      name={permission.name}
                      description={permission.description}
                      value={effectiveValue(permission, draft)}
                      locked={!permission.is_user_overridable}
                      dirty={permission.permission_key in draft}
                      disabled={save.isPending}
                      onChange={(value) =>
                        setDraft((current) =>
                          applySwitchChange(current, permission, value)
                        )
                      }
                      note={
                        <PersonalSettingNote
                          permission={permission}
                          isPersonal={
                            personalSetting(permission, draft) !== null
                          }
                          name={isSelf ? "you" : name}
                          roleLabel={roleLabel}
                          disabled={save.isPending}
                          onReset={() =>
                            setDraft((current) =>
                              applyReset(current, permission)
                            )
                          }
                        />
                      }
                    />
                  ))}
                </ListCard>
              </section>
            ))
          )}

          <PermissionSaveBar
            changeCount={changeCount}
            caption={`For ${name}`}
            isSaving={save.isPending}
            onDiscard={() => setDraft({})}
            onSave={onSave}
          />
        </TabsContent>

        <TabsContent value="history">
          <UserPermissionAuditList userId={user.id} name={name} />
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={confirmSelfSave}
        onOpenChange={setConfirmSelfSave}
        title="Change your own access?"
        description={
          losesThisPage
            ? "You're turning off Configure role permissions for yourself. You won't be able to open this page again."
            : "These settings apply to your own account straight away."
        }
        confirmText="Save"
        destructive={losesThisPage}
        isPending={save.isPending}
        onConfirm={commitSave}
      />

      <ConfirmDialog
        open={Boolean(pendingRole)}
        onOpenChange={(open) => !open && setPendingRole(null)}
        title={isSelf ? "Change your own role?" : "Change role?"}
        description={roleChangeDescription}
        confirmText="Change role"
        destructive={isSelf}
        isPending={updateRole.isPending}
        onConfirm={() =>
          pendingRole &&
          updateRole.mutate(
            { userId: user.id, role: pendingRole },
            {
              onSuccess: () => setRole(pendingRole),
              onSettled: () => setPendingRole(null),
            }
          )
        }
      />

      <ConfirmDialog {...guard.confirmProps} />
    </>
  )
}

/**
 * The line under a permission: "Set just for Maria Santos · Parishioners have
 * it off" with a Reset, or, for a key only the role can change, that.
 */
function PersonalSettingNote({
  permission,
  isPersonal,
  name,
  roleLabel,
  disabled,
  onReset,
}: {
  permission: UserPermission
  isPersonal: boolean
  name: string
  roleLabel: string
  disabled: boolean
  onReset: () => void
}) {
  if (!permission.is_user_overridable) {
    return (
      <p className="text-sm text-muted-foreground">
        Only changeable for the whole role.
      </p>
    )
  }
  if (!isPersonal) return null

  return (
    <div className="flex flex-wrap items-center gap-x-2">
      <p className="text-sm text-muted-foreground">
        <span className="font-semibold text-primary">Set just for {name}</span>
        {` · ${roleLabel}s have it ${permission.role_value ? "on" : "off"}`}
      </p>
      <Button
        variant="link"
        className="h-auto px-1 py-1"
        disabled={disabled}
        onClick={onReset}
        aria-label={`Reset ${permission.name} to the ${roleLabel} setting`}
      >
        Reset
      </Button>
    </div>
  )
}

function PageSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-24 w-full rounded-2xl" />
      <Skeleton className="h-11 w-64 rounded-full" />
      {Array.from({ length: 5 }, (_, i) => (
        <Skeleton key={i} className="h-16 w-full rounded-xl" />
      ))}
    </div>
  )
}

function Notice({
  icon,
  title,
  description,
}: {
  icon: string
  title: string
  description: string
}) {
  return (
    <Empty className="border border-brand-outline bg-white">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon icon={icon} />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
