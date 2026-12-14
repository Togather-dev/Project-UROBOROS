import { useState } from "react"
import { Icon } from "@iconify/react"
import { Link } from "react-router-dom"

import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { ListPagination } from "@/components/common/ListPagination"
import { UserAvatar } from "@/components/common/UserAvatar"
import { Badge } from "@/components/ui/badge"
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
import { Spinner } from "@/components/ui/spinner"
import {
  ROLE_LABELS,
  USER_ROLES,
  isUserRole,
  type UserRole,
} from "@/constants/roles"
import { useAuth } from "@/features/auth/hooks/use-auth"
import {
  ListCard,
  ListCardRow,
} from "@/features/configuration/components/list-card"
import { LoadError } from "@/features/configuration/components/load-error"
import { TabToolbar } from "@/features/configuration/components/tab-toolbar"
import {
  useUpdateUserRole,
  useUserDirectory,
} from "@/features/configuration/hooks/use-user-directory"
import type { UserPermissionsLocationState } from "@/features/configuration/pages/user-permissions-page"
import { USERS_PAGE_SIZE } from "@/features/configuration/services/users.service"
import type { DirectoryUser } from "@/features/configuration/types/configuration.types"
import { PERMISSIONS } from "@/features/permissions/constants"
import { useHasPermission } from "@/features/permissions/hooks/use-permissions"
import { useDebounce } from "@/hooks/use-debounce"
import { fullName } from "@/lib/format"

const roleItems = USER_ROLES.map((role) => ({
  value: role,
  label: ROLE_LABELS[role],
}))
const filterItems = USER_ROLES.map((role) => ({
  value: role,
  label: `${ROLE_LABELS[role]}s`,
}))

type PendingChange = { user: DirectoryUser; role: UserRole }

export function UsersTab() {
  const { user: me } = useAuth()
  const canManageRoles = useHasPermission(PERMISSIONS.manageRoles)
  const canManagePermissions = useHasPermission(PERMISSIONS.managePermissions)
  const [role, setRole] = useState<UserRole>("parishioner")
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebounce(search.trim())
  const [pending, setPending] = useState<PendingChange | null>(null)

  const { data, isLoading, isError, isPlaceholderData, refetch } =
    useUserDirectory(role, page, debouncedSearch)
  const updateRole = useUpdateUserRole()

  const users = data?.users ?? []
  const pageCount = Math.ceil((data?.total ?? 0) / USERS_PAGE_SIZE)
  const isSelf = pending?.user.id === me?.id

  return (
    <div className="flex flex-col gap-4">
      <TabToolbar
        search={{
          value: search,
          onChange: (value) => {
            setSearch(value)
            setPage(0)
          },
          placeholder: "Search by name",
          label: "Search users by name",
        }}
        count={data && `${data.total} ${data.total === 1 ? "user" : "users"}`}
      >
        <Select
          items={filterItems}
          value={role}
          onValueChange={(value) => {
            if (isUserRole(value)) {
              setRole(value)
              setPage(0)
            }
          }}
        >
          <SelectTrigger
            className="h-10 w-full bg-white text-primary sm:w-44"
            aria-label="Filter by role"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {filterItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        {isPlaceholderData && (
          <Spinner className="text-primary" aria-label="Loading users" />
        )}
      </TabToolbar>

      {isLoading ? (
        <ListCard>
          {Array.from({ length: 6 }, (_, i) => (
            <ListCardRow key={i}>
              <Skeleton className="size-10 rounded-full" />
              <div className="flex flex-1 flex-col gap-1.5">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-24" />
              </div>
            </ListCardRow>
          ))}
        </ListCard>
      ) : isError ? (
        <LoadError title="Couldn't load users" onRetry={() => refetch()} />
      ) : users.length === 0 ? (
        <Empty className="border border-brand-outline bg-white">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Icon icon="mingcute:user-search-line" />
            </EmptyMedia>
            <EmptyTitle>No users found</EmptyTitle>
            <EmptyDescription>
              {debouncedSearch
                ? "Try a different name."
                : `There are no ${ROLE_LABELS[role].toLowerCase()}s yet.`}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ListCard aria-busy={isPlaceholderData}>
          {users.map((user) => (
            <ListCardRow key={user.id} className="flex-wrap">
              <UserIdentity
                user={user}
                isMe={user.id === me?.id}
                // A user who declined consent is hidden by RLS, so nothing
                // about them can change (as v2).
                canOpen={
                  canManagePermissions && user.consent_status !== "declined"
                }
              />
              {canManageRoles && (
                <Select
                  items={roleItems}
                  value={user.role}
                  onValueChange={(value) => {
                    if (isUserRole(value) && value !== user.role) {
                      setPending({ user, role: value })
                    }
                  }}
                  disabled={updateRole.isPending}
                >
                  <SelectTrigger
                    className="ml-13 h-10 w-36 text-primary sm:ml-0"
                    aria-label={`Role for ${fullName(user)}`}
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
              )}
            </ListCardRow>
          ))}
        </ListCard>
      )}

      <ListPagination
        page={page}
        pageCount={pageCount}
        onPageChange={setPage}
      />

      <ConfirmDialog
        open={Boolean(pending)}
        onOpenChange={(open) => !open && setPending(null)}
        title={isSelf ? "Change your own role?" : "Change role?"}
        description={
          pending &&
          (isSelf
            ? `You'll become a ${ROLE_LABELS[pending.role].toLowerCase()} and may lose access to this page.`
            : `${fullName(pending.user)} will become a ${ROLE_LABELS[pending.role].toLowerCase()} and get that role's permissions. Any permissions set just for them go back to the role's settings.`)
        }
        confirmText="Change role"
        destructive={isSelf}
        isPending={updateRole.isPending}
        onConfirm={() =>
          pending &&
          updateRole.mutate(
            { userId: pending.user.id, role: pending.role },
            { onSettled: () => setPending(null) }
          )
        }
      />
    </div>
  )
}

/** Avatar, name and role; opens the user's permissions page when allowed. */
function UserIdentity({
  user,
  isMe,
  canOpen,
}: {
  user: DirectoryUser
  isMe: boolean
  canOpen: boolean
}) {
  const inner = (
    <>
      <UserAvatar person={user} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="flex flex-wrap items-center gap-1.5 font-medium text-primary">
          {fullName(user)}
          {isMe && <Badge variant="secondary">You</Badge>}
          {user.consent_status === "declined" && (
            <Badge variant="outline">Declined consent</Badge>
          )}
        </p>
        <p className="text-sm text-muted-foreground">
          {ROLE_LABELS[user.role]}
        </p>
      </div>
    </>
  )

  // min-w-56 wraps the role picker under the name on phones.
  if (!canOpen) {
    return (
      <div className="flex min-w-56 flex-1 items-center gap-3">{inner}</div>
    )
  }

  const state: UserPermissionsLocationState = { user }
  return (
    <Link
      to={`/configuration/users/${user.id}`}
      state={state}
      aria-label={`${fullName(user)}: role and permissions`}
      className="-m-2 flex min-w-56 flex-1 items-center gap-3 rounded-xl p-2 transition-colors outline-none hover:bg-brand-surface focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      {inner}
      <Icon
        icon="mingcute:right-line"
        className="size-5 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
    </Link>
  )
}
