import { useState } from "react"
import { Icon } from "@iconify/react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@/components/ui/item"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { ROLE_LABELS } from "@/constants/roles"
import { usePermissionAuditLogs } from "@/features/configuration/hooks/use-role-permissions"
import { formatDateTime } from "@/lib/format"

/** Collapsible change history under the matrix. Loads on first open. */
export function PermissionAuditLog() {
  const [open, setOpen] = useState(false)
  const {
    data,
    isLoading,
    isError,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = usePermissionAuditLogs(open)
  const logs = data?.pages.flat() ?? []

  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className="rounded-xl border"
    >
      <CollapsibleTrigger
        render={
          <Button
            variant="ghost"
            className="h-auto w-full justify-between rounded-xl px-4 py-3"
          />
        }
      >
        <span className="flex items-center gap-2 font-semibold text-primary">
          <Icon icon="mingcute:history-line" />
          History
        </span>
        <Icon
          icon="mingcute:down-line"
          className={
            open ? "rotate-180 transition-transform" : "transition-transform"
          }
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="border-t p-4">
        {isLoading ? (
          <div className="flex flex-col gap-2">
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : isError ? (
          <p className="text-sm text-destructive">Unable to load history.</p>
        ) : logs.length === 0 ? (
          <p className="text-sm text-muted-foreground">No changes yet.</p>
        ) : (
          <ItemGroup className="gap-2">
            {logs.map((log) => (
              <Item key={log.id} variant="outline" size="sm">
                <ItemContent>
                  <ItemTitle className="flex-wrap">
                    {log.permission_name}
                    <Badge variant="secondary">{ROLE_LABELS[log.role]}</Badge>
                    <Badge variant={log.new_value ? "default" : "outline"}>
                      {log.new_value ? "Enabled" : "Disabled"}
                    </Badge>
                  </ItemTitle>
                  <ItemDescription>
                    {log.changed_by_name || "Someone"} ·{" "}
                    {formatDateTime(log.created_at)}
                  </ItemDescription>
                </ItemContent>
              </Item>
            ))}
            {hasNextPage && (
              <Button
                variant="ghost"
                size="sm"
                className="self-center"
                disabled={isFetchingNextPage}
                onClick={() => fetchNextPage()}
              >
                {isFetchingNextPage && <Spinner />}
                Load more
              </Button>
            )}
          </ItemGroup>
        )}
      </CollapsibleContent>
    </Collapsible>
  )
}
