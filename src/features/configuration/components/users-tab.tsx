import { useState } from "react"
import { Icon } from "@iconify/react"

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
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  ROLE_LABELS,
  USER_ROLES,
  isUserRole,
  type UserRole,
} from "@/constants/roles"
import { useAuth } from "@/features/auth/hooks/use-auth"
import {
  useUpdateUserRole,
  useUserDirectory,
} from "@/features/configuration/hooks/use-user-directory"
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
  const [role, setRole] = useState<UserRole>("parishioner")
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebounce(search.trim())
  const [pending, setPending] = useState<PendingChange | null>(null)

  const { data, isLoading, isError, isPlaceholderData } = useUserDirectory(
    role,
    page,
    debouncedSearch
  )
  const updateRole = useUpdateUserRole()

  const users = data?.users ?? []
  const pageCount = Math.ceil((data?.total ?? 0) / USERS_PAGE_SIZE)
  const isSelf = pending?.user.id === me?.id

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <InputGroup className="h-9 rounded-full sm:max-w-xs">
          <InputGroupAddon>
            <Icon icon="mingcute:search-line" />
          </InputGroupAddon>
          <InputGroupInput
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(0)
            }}
            placeholder="Search by name"
            aria-label="Search users by name"
          />
        </InputGroup>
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
          <SelectTrigger className="w-44" aria-label="Filter by role">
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
        {data && (
          <p className="text-xs text-muted-foreground sm:ml-auto">
            {data.total} {data.total === 1 ? "user" : "users"}
          </p>
        )}
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-xl" />
          ))}
        </div>
      ) : isError ? (
        <p className="rounded-xl border p-8 text-center text-sm text-destructive">
          Unable to load users.
        </p>
      ) : users.length === 0 ? (
        <Empty className="border">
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
        <ItemGroup
          className={isPlaceholderData ? "gap-2 opacity-60" : "gap-2"}
          aria-busy={isPlaceholderData}
        >
          {users.map((user) => (
            <Item key={user.id} variant="outline">
              <ItemMedia>
                <UserAvatar person={user} />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>
                  {fullName(user)}
                  {user.id === me?.id && <Badge variant="secondary">You</Badge>}
                  {user.consent_status === "declined" && (
                    <Badge variant="outline">Declined consent</Badge>
                  )}
                </ItemTitle>
                <ItemDescription>{ROLE_LABELS[user.role]}</ItemDescription>
              </ItemContent>
              {canManageRoles && (
                <ItemActions>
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
                      className="w-36"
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
                </ItemActions>
              )}
            </Item>
          ))}
        </ItemGroup>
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
            : `${fullName(pending.user)} will become a ${ROLE_LABELS[pending.role].toLowerCase()} and get that role's permissions.`)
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
