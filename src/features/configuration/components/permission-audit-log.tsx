import { useState } from "react"
import { Icon } from "@iconify/react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { ROLE_LABELS } from "@/constants/roles"
import {
  IconTile,
  ListCard,
  ListCardRow,
} from "@/features/configuration/components/list-card"
import { usePermissionAuditLogs } from "@/features/configuration/hooks/use-role-permissions"
import { formatDateTime } from "@/lib/format"
import { cn } from "@/lib/utils"

/** Collapsible change history under the matrix. Loads on first open. */
export function PermissionAuditLog() {
  const [open, setOpen] = useState(false)
  const {
    data,
    isLoading,
    isError,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = usePermissionAuditLogs(open)
  const logs = data?.pages.flat() ?? []

  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className="rounded-2xl border border-brand-outline bg-white shadow-card"
    >
      <CollapsibleTrigger
        render={
          <Button
            variant="ghost"
            className="h-auto w-full justify-between gap-3 rounded-2xl px-4 py-3 hover:bg-brand-surface aria-expanded:rounded-b-none aria-expanded:bg-transparent"
          />
        }
      >
        <span className="flex items-center gap-3 text-left">
          <IconTile icon="mingcute:history-line" />
          <span className="flex flex-col">
            <span className="font-semibold text-primary">History</span>
            <span className="text-sm font-normal text-muted-foreground">
              Recent permission changes
            </span>
          </span>
        </span>
        <Icon
          icon="mingcute:down-line"
          className={cn(
            "size-5 text-muted-foreground transition-transform",
            open && "rotate-180"
          )}
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="border-t border-brand-outline p-4">
        {isLoading ? (
          <div className="flex flex-col gap-2">
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-destructive">Couldn't load history.</p>
            <Button variant="outline" onClick={() => refetch()}>
              <Icon icon="mingcute:refresh-2-line" />
              Try again
            </Button>
          </div>
        ) : logs.length === 0 ? (
          <p className="text-sm text-muted-foreground">No changes yet.</p>
        ) : (
          <div className="flex flex-col gap-4">
            <ListCard className="shadow-none">
              {logs.map((log) => (
                <ListCardRow key={log.id} className="items-start">
                  <span
                    className={cn(
                      "mt-1 flex size-8 shrink-0 items-center justify-center rounded-lg",
                      log.new_value
                        ? "bg-brand-tint text-primary"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    <Icon
                      icon={
                        log.new_value
                          ? "mingcute:check-line"
                          : "mingcute:close-line"
                      }
                      className="size-4"
                      aria-hidden="true"
                    />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="flex flex-wrap items-center gap-1.5 text-sm font-medium text-primary">
                      {log.permission_name}
                      <Badge variant="secondary">{ROLE_LABELS[log.role]}</Badge>
                      <Badge variant={log.new_value ? "default" : "outline"}>
                        {log.new_value ? "Enabled" : "Disabled"}
                      </Badge>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {log.changed_by_name || "Someone"} ·{" "}
                      {formatDateTime(log.created_at)}
                    </p>
                  </div>
                </ListCardRow>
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
        )}
      </CollapsibleContent>
    </Collapsible>
  )
}
