import { Icon } from "@iconify/react"

import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { ROLE_LABELS } from "@/constants/roles"
import {
  ListCard,
  ListCardRow,
} from "@/features/configuration/components/list-card"
import { LoadError } from "@/features/configuration/components/load-error"
import { useUserPermissionAuditLogs } from "@/features/configuration/hooks/use-user-permissions"
import type { UserPermissionAuditLog } from "@/features/configuration/types/configuration.types"
import { moduleLabel } from "@/features/configuration/utils"
import { formatDateTime } from "@/lib/format"
import { cn } from "@/lib/utils"

/** One person's personal-permission history, newest first. */
export function UserPermissionAuditList({
  userId,
  name,
}: {
  userId: string
  name: string
}) {
  const {
    data,
    isLoading,
    isError,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useUserPermissionAuditLogs(userId)
  const logs = data?.pages.flat() ?? []

  if (isLoading) {
    return (
      <div className="flex flex-col gap-2">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-xl" />
        ))}
      </div>
    )
  }

  if (isError) {
    return <LoadError title="Couldn't load history" onRetry={() => refetch()} />
  }

  if (logs.length === 0) {
    return (
      <Empty className="border border-brand-outline bg-white">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Icon icon="mingcute:history-line" />
          </EmptyMedia>
          <EmptyTitle>No changes yet</EmptyTitle>
          <EmptyDescription>
            Permissions set just for {name} will show here.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <ListCard>
        {logs.map((log) => (
          <AuditRow key={log.id} log={log} />
        ))}
      </ListCard>
      {hasNextPage && (
        <Button
          variant="outline"
          className="self-center"
          disabled={isFetchingNextPage}
          onClick={() => fetchNextPage()}
        >
          {isFetchingNextPage && <Spinner />}
          Load more
        </Button>
      )}
    </div>
  )
}

/**
 * One entry in v2's words: "Jane Doe turned on Post announcements", "… reset
 * Post announcements to the role setting (now off)", or "… changed the role to
 * Volunteer, which reset Post announcements (now on)". Green when the person
 * gained access, red when they lost it, grey when it didn't move.
 */
function AuditRow({ log }: { log: UserPermissionAuditLog }) {
  const accessChanged = log.old_effective !== log.new_effective
  const gained = accessChanged && log.new_effective
  const lost = accessChanged && !log.new_effective
  const nowState = log.new_effective ? " (now on)" : " (now off)"
  const actor = (
    <strong className="font-semibold text-primary">
      {log.changed_by_name || "Someone"}
    </strong>
  )
  const permission = (
    <strong className="font-semibold text-primary">
      {log.permission_name}
    </strong>
  )

  return (
    <ListCardRow className="items-start">
      <span
        className={cn(
          "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full",
          gained
            ? "bg-emerald-50 text-emerald-700"
            : lost
              ? "bg-destructive/10 text-destructive"
              : "bg-muted text-muted-foreground"
        )}
      >
        <Icon
          icon={
            log.new_effective ? "mingcute:check-line" : "mingcute:close-line"
          }
          className="size-4"
          aria-hidden="true"
        />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="text-sm text-foreground/80">
          {log.reason === "role_change" ? (
            <>
              {actor} changed the role to{" "}
              <strong className="font-semibold text-primary">
                {ROLE_LABELS[log.new_role]}
              </strong>
              , which reset {permission}
              {nowState}
            </>
          ) : log.new_setting === null ? (
            <>
              {actor} reset {permission} to the role setting{nowState}
            </>
          ) : (
            <>
              {actor} {log.new_setting ? "turned on" : "turned off"}{" "}
              {permission}
            </>
          )}
        </p>
        <p className="text-sm text-muted-foreground">
          {moduleLabel(log.module)} · {formatDateTime(log.created_at)}
        </p>
      </div>
    </ListCardRow>
  )
}
