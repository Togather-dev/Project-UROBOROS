import { useMemo, useState } from "react"
import { Icon } from "@iconify/react"

import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { UserAvatar } from "@/components/common/UserAvatar"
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
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { ROLE_LABELS } from "@/constants/roles"
import { useAuth } from "@/features/auth/hooks/use-auth"
import {
  ActionMenu,
  ActionMenuItem,
} from "@/features/ministries/components/action-menu"
import { AddMembersDialog } from "@/features/ministries/components/add-members-dialog"
import { MemberPermissionsDialog } from "@/features/ministries/components/member-permissions-dialog"
import {
  useGroupMembers,
  useRemoveGroupMember,
} from "@/features/ministries/hooks/use-groups"
import type {
  GroupDetail,
  GroupMember,
} from "@/features/ministries/types/ministry.types"
import {
  GROUP_PERMISSIONS,
  grantCount,
} from "@/features/ministries/utils/ministry.utils"
import { formatDate, formatDateTime, fullName } from "@/lib/format"

type MemberSort = "name" | "newest" | "oldest"

const SORT_ITEMS: { value: MemberSort; label: string }[] = [
  { value: "name", label: "Name (A–Z)" },
  { value: "newest", label: "Recently added" },
  { value: "oldest", label: "Oldest first" },
]

function isMemberSort(value: unknown): value is MemberSort {
  return SORT_ITEMS.some((item) => item.value === value)
}

/** Members without a date sort last either way. */
function addedTime(member: GroupMember, missing: number) {
  return member.joined_at ? new Date(member.joined_at).getTime() : missing
}

interface GroupMembersTabProps {
  group: GroupDetail
  ministryName: string
  /** The ministry's coordinators: set permissions, remove anyone. */
  canManageGroup: boolean
  /** "Add or remove members": add people, remove members without permissions. */
  canManageMembers: boolean
}

export function GroupMembersTab({
  group,
  ministryName,
  canManageGroup,
  canManageMembers,
}: GroupMembersTabProps) {
  const { user } = useAuth()
  const { data: members, isLoading, isError } = useGroupMembers(group.id)
  const remove = useRemoveGroupMember()

  const [search, setSearch] = useState("")
  const [sort, setSort] = useState<MemberSort>("name")
  const [addOpen, setAddOpen] = useState(false)
  const [permissionsId, setPermissionsId] = useState<string | null>(null)
  const [removing, setRemoving] = useState<GroupMember | null>(null)

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    const matches = query
      ? (members ?? []).filter((member) =>
          fullName(member.user, "").toLowerCase().includes(query)
        )
      : (members ?? [])
    // The server returns them by name already.
    if (sort === "name") return matches
    return [...matches].sort((a, b) =>
      sort === "newest"
        ? addedTime(b, -Infinity) - addedTime(a, -Infinity)
        : addedTime(a, Infinity) - addedTime(b, Infinity)
    )
  }, [members, search, sort])

  const memberUserIds = useMemo(
    () =>
      new Set(
        (members ?? []).flatMap((member) =>
          member.user ? [member.user.id] : []
        )
      ),
    [members]
  )
  // Looked up from fresh data so the dialog reflects a save straight away.
  const permissionsMember =
    members?.find((member) => member.id === permissionsId) ?? null

  const showPermissions = canManageGroup || canManageMembers

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <div className="flex min-h-10 items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Members
          {members && (
            <Badge
              variant="secondary"
              className="h-5 min-w-5 px-1.5 text-[11px] tracking-normal"
            >
              {members.length}
            </Badge>
          )}
        </h3>
        {canManageMembers && (
          <Button variant="outline" onClick={() => setAddOpen(true)}>
            <Icon icon="mingcute:user-add-2-line" />
            Add members
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <InputGroup className="h-10 rounded-full bg-white sm:flex-1">
          <InputGroupAddon>
            <Icon icon="mingcute:search-line" />
          </InputGroupAddon>
          <InputGroupInput
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search members"
            aria-label="Search members"
          />
          {search.trim() && members && (
            <InputGroupAddon align="inline-end" className="text-xs">
              {filtered.length} of {members.length}
            </InputGroupAddon>
          )}
        </InputGroup>
        <Select
          items={SORT_ITEMS}
          value={sort}
          onValueChange={(value) => isMemberSort(value) && setSort(value)}
        >
          <SelectTrigger
            className="w-full bg-white pr-3 pl-3.5 data-[size=default]:h-10 sm:w-48"
            aria-label="Sort members"
          >
            <Icon
              icon="mingcute:sort-descending-line"
              className="text-muted-foreground"
            />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {SORT_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div
          className="flex flex-col overflow-hidden rounded-xl border border-brand-outline bg-white"
          aria-busy="true"
        >
          {Array.from({ length: 5 }, (_, i) => (
            <div
              key={i}
              className="flex items-center gap-3 border-b border-brand-outline px-4 py-3 last:border-b-0"
            >
              <Skeleton className="size-10 rounded-full" />
              <div className="flex flex-1 flex-col gap-1.5">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-28" />
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <p className="rounded-xl border border-brand-outline bg-white p-8 text-center text-sm text-destructive">
          Unable to load members.
        </p>
      ) : filtered.length === 0 ? (
        <Empty className="border border-brand-outline bg-white">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Icon icon="mingcute:group-2-line" />
            </EmptyMedia>
            <EmptyTitle>
              {search.trim() ? "No one matches your search" : "No members yet"}
            </EmptyTitle>
            {!search.trim() && (
              <EmptyDescription>
                {canManageMembers
                  ? "Add people to start the group."
                  : "Members will appear here once they're added."}
              </EmptyDescription>
            )}
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="flex flex-col overflow-hidden rounded-xl border border-brand-outline bg-white shadow-card">
          {filtered.map((member) => {
            const grants = grantCount(member)
            // Mirrors the delete policy: "Add or remove members" can't remove
            // someone who holds permissions.
            const canRemove =
              canManageGroup || (canManageMembers && grants === 0)
            const isMe = member.user?.id === user?.id
            const role = member.user?.role
              ? ROLE_LABELS[member.user.role]
              : null

            return (
              <li
                key={member.id}
                className="flex items-center gap-3 border-b border-brand-outline px-3 py-3 transition-colors last:border-b-0 hover:bg-brand-surface/60 sm:px-4"
              >
                <UserAvatar person={member.user} size="lg" />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate font-medium text-primary">
                    {fullName(member.user, "Former member")}
                    {isMe && (
                      <span className="font-normal text-muted-foreground">
                        {" "}
                        (You)
                      </span>
                    )}
                  </span>
                  <span className="flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
                    {role && (
                      <>
                        <span>{role}</span>
                        {member.joined_at && <span aria-hidden>·</span>}
                      </>
                    )}
                    {member.joined_at && (
                      <time
                        dateTime={member.joined_at}
                        title={formatDateTime(member.joined_at)}
                      >
                        Added {formatDate(member.joined_at)}
                      </time>
                    )}
                  </span>
                  {showPermissions && grants > 0 && (
                    <div
                      aria-label="Group permissions"
                      className="flex flex-wrap gap-1 pt-1"
                    >
                      {GROUP_PERMISSIONS.filter(
                        (permission) => member[permission.column]
                      ).map((permission) => (
                        <Badge
                          key={permission.column}
                          variant="secondary"
                          title={permission.name}
                          className="h-5 px-1.5 text-[11px] font-medium"
                        >
                          {permission.short}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
                {(canManageGroup || canRemove) && (
                  <ActionMenu
                    trigger="more"
                    label={`Manage ${fullName(member.user)}`}
                    title="Member"
                  >
                    {canManageGroup && (
                      <ActionMenuItem
                        icon="mingcute:shield-line"
                        title="Permissions"
                        description="Choose what they can do in this group"
                        onClick={() => setPermissionsId(member.id)}
                      />
                    )}
                    {canRemove && (
                      <ActionMenuItem
                        icon="mingcute:user-remove-2-line"
                        title="Remove from group"
                        description="Their group permissions are removed too"
                        destructive
                        onClick={() => setRemoving(member)}
                      />
                    )}
                  </ActionMenu>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {canManageMembers && group.ministry_id && (
        <AddMembersDialog
          open={addOpen}
          onOpenChange={setAddOpen}
          groupId={group.id}
          groupName={group.name}
          ministryId={group.ministry_id}
          memberUserIds={memberUserIds}
        />
      )}

      <MemberPermissionsDialog
        member={permissionsMember}
        groupName={group.name}
        ministryName={ministryName}
        canEdit={canManageGroup}
        onOpenChange={(open) => !open && setPermissionsId(null)}
      />

      <ConfirmDialog
        open={Boolean(removing)}
        onOpenChange={(open) => !open && setRemoving(null)}
        title="Remove member?"
        description={
          <>
            Remove <strong>{fullName(removing?.user)}</strong> from {group.name}
            ? Any permissions they hold in the group are lost.
          </>
        }
        confirmText="Remove"
        destructive
        isPending={remove.isPending}
        onConfirm={() =>
          removing &&
          remove.mutate(removing.id, { onSuccess: () => setRemoving(null) })
        }
      />
    </div>
  )
}
