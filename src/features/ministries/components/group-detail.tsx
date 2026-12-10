import { useMemo, useState } from "react"
import { Icon } from "@iconify/react"

import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AnnouncementDetailDialog } from "@/features/announcements/components/announcement-detail-dialog"
import {
  AnnouncementScopeContext,
  type GroupAnnouncementScope,
} from "@/features/announcements/context/announcement-scope"
import {
  ActionMenu,
  ActionMenuItem,
} from "@/features/ministries/components/action-menu"
import { DeleteGroupDialog } from "@/features/ministries/components/delete-group-dialog"
import { GroupAnnouncementsTab } from "@/features/ministries/components/group-announcements-tab"
import { GroupFormDialog } from "@/features/ministries/components/group-form-dialog"
import { GroupMembersTab } from "@/features/ministries/components/group-members-tab"
import { MinistryImage } from "@/features/ministries/components/ministry-image"
import { useGroup } from "@/features/ministries/hooks/use-groups"
import {
  useCanManageMinistry,
  useGroupPermissions,
} from "@/features/ministries/hooks/use-ministry-access"
import type { GroupDetail as Group } from "@/features/ministries/types/ministry.types"

type GroupTab = "announcements" | "members"

interface GroupDetailProps {
  groupId: string
  /** Back to the list, when the group can't be shown. */
  onBack: () => void
  /** Opens the group's ministry overview (header link, mobile back, after delete). */
  onOpenMinistry: (ministryId: string) => void
}

/** The right pane: one group's header and its Announcements / Members tabs. */
export function GroupDetail({
  groupId,
  onBack,
  onOpenMinistry,
}: GroupDetailProps) {
  const { data: group, isLoading, isError } = useGroup(groupId)

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4 p-4 md:p-6" aria-busy="true">
        <div className="flex items-center gap-3">
          <Skeleton className="size-12 rounded-full" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
        <Skeleton className="h-8 w-64 rounded-full" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    )
  }

  // RLS hides groups the user isn't part of, so a missing row covers both.
  if (isError || !group) {
    return (
      <Empty className="m-4">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Icon icon="mingcute:group-2-line" />
          </EmptyMedia>
          <EmptyTitle>Group not found</EmptyTitle>
          <EmptyDescription>
            It may have been deleted, or you're not a member of it.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="outline" onClick={onBack}>
            Back to ministries
          </Button>
        </EmptyContent>
      </Empty>
    )
  }

  return (
    <GroupPanel group={group} onBack={onBack} onOpenMinistry={onOpenMinistry} />
  )
}

function GroupPanel({
  group,
  onBack,
  onOpenMinistry,
}: {
  group: Group
  onBack: () => void
  onOpenMinistry: (ministryId: string) => void
}) {
  const ministryId = group.ministry_id ?? undefined
  const ministryName = group.ministry?.ministry_name ?? "Ministry"
  const canManageGroup = useCanManageMinistry(ministryId)
  const permissions = useGroupPermissions(ministryId, group.id)
  const [tab, setTab] = useState<GroupTab>("announcements")
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const goToMinistry = () =>
    ministryId ? onOpenMinistry(ministryId) : onBack()

  const scope = useMemo<GroupAnnouncementScope>(
    () => ({
      kind: "group",
      groupId: group.id,
      ministryId: ministryId ?? "",
      groupName: group.name,
      canPost: permissions.post_announcements,
      canManage: permissions.manage_announcements,
      canModerateComments: permissions.moderate_comments,
    }),
    [
      group.id,
      group.name,
      ministryId,
      permissions.post_announcements,
      permissions.manage_announcements,
      permissions.moderate_comments,
    ]
  )

  return (
    <AnnouncementScopeContext value={scope}>
      <div className="flex h-full min-h-0 flex-col">
        <header className="flex shrink-0 items-center gap-3 border-b border-brand-outline px-3 py-3 md:px-6">
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Back to ${ministryName}`}
            className="-ml-1 shrink-0 lg:hidden"
            onClick={goToMinistry}
          >
            <Icon icon="mingcute:left-line" className="size-5" />
          </Button>
          <MinistryImage
            path={group.image_url}
            shape="circle"
            className="size-11"
          />
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-semibold text-primary">
              {group.name}
            </h2>
            <p className="truncate text-xs text-muted-foreground">
              <button
                type="button"
                onClick={goToMinistry}
                className="rounded-sm font-medium text-primary/80 underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                {ministryName}
              </button>
              {group.description && ` · ${group.description}`}
            </p>
          </div>
          {canManageGroup && (
            <ActionMenu
              trigger="settings"
              label={`Manage ${group.name}`}
              title="Manage group"
            >
              <ActionMenuItem
                icon="mingcute:edit-2-line"
                title="Edit group"
                description="Name, image and description"
                onClick={() => setEditOpen(true)}
              />
              <ActionMenuItem
                icon="mingcute:delete-2-line"
                title="Delete group…"
                description="Removes its members and announcements"
                destructive
                onClick={() => setDeleteOpen(true)}
              />
            </ActionMenu>
          )}
        </header>

        <Tabs
          value={tab}
          onValueChange={(value) => setTab(value as GroupTab)}
          className="min-h-0 flex-1 gap-0"
        >
          <div className="shrink-0 border-b border-brand-outline px-3 py-3 md:px-6">
            <TabsList className="w-full justify-between group-data-horizontal/tabs:h-auto">
              <TabsTrigger value="announcements" className="flex-1 px-3 py-2">
                <Icon icon="mingcute:announcement-line" />
                Announcements
              </TabsTrigger>
              <TabsTrigger value="members" className="flex-1 px-3 py-2">
                <Icon icon="mingcute:group-2-line" />
                Members
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent
            value="announcements"
            className="min-h-0 overflow-y-auto bg-brand-surface/50 px-2 py-3 sm:p-4 md:p-6"
          >
            <GroupAnnouncementsTab
              groupId={group.id}
              canPost={permissions.post_announcements}
            />
          </TabsContent>
          <TabsContent
            value="members"
            className="min-h-0 overflow-y-auto bg-brand-surface/50 p-3 sm:p-4 md:p-6"
          >
            <GroupMembersTab
              group={group}
              ministryName={ministryName}
              canManageGroup={canManageGroup}
              canManageMembers={permissions.manage_members}
            />
          </TabsContent>
        </Tabs>

        {/* Opens a post from ?announcementId= under the group's rules. */}
        <AnnouncementDetailDialog />

        {canManageGroup && ministryId && (
          <>
            <GroupFormDialog
              open={editOpen}
              onOpenChange={setEditOpen}
              ministryId={ministryId}
              ministryName={ministryName}
              group={group}
            />
            <DeleteGroupDialog
              open={deleteOpen}
              onOpenChange={setDeleteOpen}
              group={group}
              onDeleted={goToMinistry}
            />
          </>
        )}
      </div>
    </AnnouncementScopeContext>
  )
}
