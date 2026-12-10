import { useMemo, useState, type ReactNode } from "react"
import { Icon } from "@iconify/react"
import { useSearchParams } from "react-router-dom"

import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { UserAvatar } from "@/components/common/UserAvatar"
import { Badge } from "@/components/ui/badge"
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
import { ROLE_LABELS } from "@/constants/roles"
import { AttendanceTab } from "@/features/ministries/attendance-report/components/attendance-tab"
import { useAuth } from "@/features/auth/hooks/use-auth"
import {
  ActionMenu,
  ActionMenuItem,
} from "@/features/ministries/components/action-menu"
import { AddCoordinatorsDialog } from "@/features/ministries/components/add-coordinators-dialog"
import { MinistryImage } from "@/features/ministries/components/ministry-image"
import { MinistryMenu } from "@/features/ministries/components/ministry-menu"
import { FormsTab } from "@/features/ministries/forms/components/forms-tab"
import { useMinistryGroups } from "@/features/ministries/hooks/use-groups"
import {
  useMinistry,
  useMinistryCoordinators,
  useRemoveMinistryCoordinator,
} from "@/features/ministries/hooks/use-ministries"
import {
  useCanAdministerMinistries,
  useCanManageMinistry,
} from "@/features/ministries/hooks/use-ministry-access"
import { useMinistryDialogs } from "@/features/ministries/hooks/use-ministry-dialogs"
import type {
  Ministry,
  PersonOption,
} from "@/features/ministries/types/ministry.types"
import {
  embeddedCount,
  plural,
} from "@/features/ministries/utils/ministry.utils"
import { PERMISSIONS } from "@/features/permissions/constants"
import { useHasPermission } from "@/features/permissions/hooks/use-permissions"
import { fullName } from "@/lib/format"

const TAB_PARAM = "tab"

type MinistryTab = "groups" | "forms" | "attendance"

interface MinistryOverviewProps {
  ministryId: string
  /** Back to the list on small screens, where the panes don't sit side by side. */
  onBack: () => void
  onSelectGroup: (groupId: string) => void
  onDeleted: () => void
}

/** The right pane for a ministry: what it is, who runs it, and its groups. */
export function MinistryOverview({
  ministryId,
  onBack,
  onSelectGroup,
  onDeleted,
}: MinistryOverviewProps) {
  const { data: ministry, isLoading, isError } = useMinistry(ministryId)

  if (isLoading) {
    return (
      <div className="flex flex-col gap-5 p-4 md:p-6" aria-busy="true">
        <div className="flex items-center gap-4">
          <Skeleton className="size-16 rounded-xl" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-3 w-64" />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-18 rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  // RLS hides ministries the user has no part in, so a missing row covers both.
  if (isError || !ministry) {
    return (
      <Empty className="m-4">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Icon icon="mingcute:church-line" />
          </EmptyMedia>
          <EmptyTitle>Ministry not found</EmptyTitle>
          <EmptyDescription>
            It may have been deleted, or you're not part of it.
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
    <MinistryPanel
      ministry={ministry}
      onBack={onBack}
      onSelectGroup={onSelectGroup}
      onDeleted={onDeleted}
    />
  )
}

function MinistryPanel({
  ministry,
  onBack,
  onSelectGroup,
  onDeleted,
}: {
  ministry: Ministry
  onBack: () => void
  onSelectGroup: (groupId: string) => void
  onDeleted: () => void
}) {
  const canManage = useCanManageMinistry(ministry.id)
  // The report's RPC requires both (`can_manage_ministry` + the key).
  const canExportAttendance = useHasPermission(PERMISSIONS.exportAttendance)
  const showAttendance = canManage && canExportAttendance
  const [searchParams, setSearchParams] = useSearchParams()
  const requested = searchParams.get(TAB_PARAM)
  const tab: MinistryTab =
    requested === "forms" || (requested === "attendance" && showAttendance)
      ? requested
      : "groups"
  const setTab = (next: MinistryTab) =>
    setSearchParams(
      (params) => {
        if (next === "groups") params.delete(TAB_PARAM)
        else params.set(TAB_PARAM, next)
        return params
      },
      { replace: true }
    )
  const { openDialog, dialogs } = useMinistryDialogs({
    onGroupCreated: (_, groupId) => onSelectGroup(groupId),
    onMinistryDeleted: onDeleted,
  })

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex shrink-0 items-start gap-3 border-b border-brand-outline px-3 py-4 md:gap-4 md:px-6">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Back to ministries"
          className="-ml-1 shrink-0 self-center lg:hidden"
          onClick={onBack}
        >
          <Icon icon="mingcute:left-line" className="size-5" />
        </Button>
        <MinistryImage
          path={ministry.image_url}
          className="size-14 rounded-xl md:size-16"
        />
        <div className="min-w-0 flex-1 self-center">
          <h2 className="text-lg font-bold text-primary md:text-xl">
            {ministry.ministry_name}
          </h2>
          {ministry.ministry_description && (
            <p className="text-sm text-muted-foreground">
              {ministry.ministry_description}
            </p>
          )}
        </div>
        <MinistryMenu
          ministry={ministry}
          onAction={openDialog}
          className="self-center"
        />
      </header>

      <Tabs
        value={tab}
        onValueChange={(value) => setTab(value as MinistryTab)}
        className="min-h-0 flex-1 gap-0"
      >
        <div className="shrink-0 border-b border-brand-outline px-3 py-3 md:px-6">
          <TabsList className="w-full justify-between group-data-horizontal/tabs:h-auto">
            <TabsTrigger value="groups" className="flex-1 px-3 py-2">
              <Icon icon="mingcute:group-3-line" />
              Groups
            </TabsTrigger>
            <TabsTrigger value="forms" className="flex-1 px-3 py-2">
              <Icon icon="mingcute:file-list-2-line" />
              Forms
            </TabsTrigger>
            {showAttendance && (
              <TabsTrigger value="attendance" className="flex-1 px-3 py-2">
                <Icon icon="mingcute:chart-bar-line" />
                Attendance
              </TabsTrigger>
            )}
          </TabsList>
        </div>

        <TabsContent
          value="groups"
          className="flex min-h-0 flex-col gap-8 overflow-y-auto bg-brand-surface/50 p-3 sm:p-4 md:p-6"
        >
          <GroupsSection
            ministry={ministry}
            canManage={canManage}
            onSelectGroup={onSelectGroup}
            onCreateGroup={() => openDialog("create-group", ministry)}
          />
          {/* Coordinator rows are only readable by the people who run it. */}
          {canManage && <CoordinatorsSection ministry={ministry} />}
        </TabsContent>
        <TabsContent
          value="forms"
          className="min-h-0 overflow-y-auto bg-brand-surface/50 p-3 sm:p-4 md:p-6"
        >
          <FormsTab
            ministryId={ministry.id}
            ministryName={ministry.ministry_name}
          />
        </TabsContent>
        {showAttendance && (
          <TabsContent
            value="attendance"
            className="min-h-0 overflow-y-auto bg-brand-surface/50 p-3 sm:p-4 md:p-6"
          >
            <AttendanceTab ministryId={ministry.id} />
          </TabsContent>
        )}
      </Tabs>

      {dialogs}
    </div>
  )
}

function SectionHeader({
  title,
  count,
  action,
}: {
  title: string
  count?: number
  action?: ReactNode
}) {
  return (
    <div className="flex min-h-8 items-center justify-between gap-3">
      <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {title}
        {count !== undefined && (
          <Badge
            variant="secondary"
            className="h-5 min-w-5 px-1.5 text-[11px] tracking-normal"
          >
            {count}
          </Badge>
        )}
      </h3>
      {action}
    </div>
  )
}

function GroupsSection({
  ministry,
  canManage,
  onSelectGroup,
  onCreateGroup,
}: {
  ministry: Ministry
  canManage: boolean
  onSelectGroup: (groupId: string) => void
  onCreateGroup: () => void
}) {
  const { data: groups, isLoading, isError } = useMinistryGroups(ministry.id)

  return (
    <section aria-label="Groups" className="flex flex-col gap-3">
      <SectionHeader title="Groups" count={groups?.length} />
      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-18 rounded-xl" />
          ))}
        </div>
      ) : isError ? (
        <p className="text-sm text-destructive">Unable to load groups.</p>
      ) : !groups?.length && !canManage ? (
        <p className="rounded-xl border border-dashed border-brand-outline bg-white p-6 text-center text-sm text-muted-foreground">
          Groups are visible to their members.
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {groups?.map((group) => (
            <li key={group.id}>
              <button
                type="button"
                onClick={() => onSelectGroup(group.id)}
                className="flex h-full w-full items-center gap-3 rounded-xl border border-brand-outline bg-white p-3 text-left shadow-card transition-colors outline-none hover:border-primary/30 hover:bg-brand-surface focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <MinistryImage
                  path={group.image_url}
                  shape="circle"
                  className="size-11"
                />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium text-primary">
                    {group.name}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {plural(embeddedCount(group.memberCount), "member")}
                    {group.description && ` · ${group.description}`}
                  </span>
                </span>
                <Icon
                  icon="mingcute:right-line"
                  className="size-4 shrink-0 text-muted-foreground"
                />
              </button>
            </li>
          ))}
          {canManage && (
            <li>
              <button
                type="button"
                onClick={onCreateGroup}
                className="flex h-full min-h-17 w-full items-center gap-3 rounded-xl border border-dashed border-brand-outline p-3 text-left text-sm font-medium text-primary outline-none hover:bg-white focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-tint">
                  <Icon icon="mingcute:add-line" className="size-5" />
                </span>
                <span className="flex flex-col">
                  New group
                  {!groups?.length && (
                    <span className="text-xs font-normal text-muted-foreground">
                      This ministry has no groups yet.
                    </span>
                  )}
                </span>
              </button>
            </li>
          )}
        </ul>
      )}
    </section>
  )
}

function CoordinatorsSection({ ministry }: { ministry: Ministry }) {
  const { user } = useAuth()
  // Choosing who coordinates is parish-level; coordinators only see the list.
  const canEdit = useCanAdministerMinistries()
  const { data, isLoading, isError } = useMinistryCoordinators(ministry.id)
  const remove = useRemoveMinistryCoordinator()
  const [addOpen, setAddOpen] = useState(false)
  const [removing, setRemoving] = useState<PersonOption | null>(null)

  const coordinatorIds = useMemo(
    () => new Set((data ?? []).map((person) => person.id)),
    [data]
  )

  const addButton = (
    <Button variant="outline" onClick={() => setAddOpen(true)}>
      <Icon icon="mingcute:user-add-2-line" />
      Add coordinators
    </Button>
  )

  return (
    <section aria-label="Coordinators" className="flex flex-col gap-3">
      <SectionHeader
        title="Coordinators"
        count={data?.length}
        action={canEdit && Boolean(data?.length) && addButton}
      />

      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 2 }, (_, i) => (
            <Skeleton key={i} className="h-17 rounded-xl" />
          ))}
        </div>
      ) : isError ? (
        <p className="text-sm text-destructive">Unable to load coordinators.</p>
      ) : !data?.length ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-brand-outline bg-white px-6 py-8 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-brand-tint text-primary">
            <Icon icon="mingcute:user-star-line" className="size-6" />
          </span>
          <div className="flex flex-col gap-1">
            <p className="font-semibold text-primary">No coordinators yet</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              Coordinators run this ministry's groups, members and permissions.
            </p>
          </div>
          {canEdit && addButton}
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((person) => (
            <li
              key={person.id}
              className="flex items-center gap-3 rounded-xl border border-brand-outline bg-white p-3 shadow-card"
            >
              <UserAvatar person={person} size="lg" className="size-11" />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-medium text-primary">
                  {fullName(person)}
                  {person.id === user?.id && (
                    <span className="font-normal text-muted-foreground">
                      {" "}
                      (You)
                    </span>
                  )}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {person.role ? ROLE_LABELS[person.role] : "Coordinator"}
                </span>
              </div>
              {canEdit && (
                <ActionMenu
                  trigger="more"
                  label={`Manage ${fullName(person)}`}
                  title="Coordinator"
                >
                  <ActionMenuItem
                    icon="mingcute:user-remove-2-line"
                    title="Remove coordinator"
                    description="They'll stop running this ministry"
                    destructive
                    onClick={() => setRemoving(person)}
                  />
                </ActionMenu>
              )}
            </li>
          ))}
        </ul>
      )}

      {canEdit && (
        <>
          <AddCoordinatorsDialog
            open={addOpen}
            onOpenChange={setAddOpen}
            ministryId={ministry.id}
            ministryName={ministry.ministry_name}
            coordinatorIds={coordinatorIds}
          />
          <ConfirmDialog
            open={removing !== null}
            onOpenChange={(open) => !open && setRemoving(null)}
            title={`Remove ${removing ? fullName(removing) : "coordinator"} as coordinator?`}
            description={`They'll no longer run ${ministry.ministry_name}'s groups, members or permissions.`}
            confirmText="Remove"
            destructive
            isPending={remove.isPending}
            onConfirm={() =>
              removing &&
              remove.mutate(
                { ministryId: ministry.id, coordinatorId: removing.id },
                { onSuccess: () => setRemoving(null) }
              )
            }
          />
        </>
      )}
    </section>
  )
}
