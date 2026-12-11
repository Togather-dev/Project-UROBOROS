import type { ReactNode } from "react"
import { Icon } from "@iconify/react"

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { cn } from "@/lib/utils"

/**
 * The Events empty and error states, in the larger type the rest of Events
 * uses: an icon tile, a title, one sentence, and an optional action.
 */
export function EventsEmpty({
  icon,
  title,
  description,
  action,
  tone = "default",
  className,
}: {
  icon: string
  title: string
  description?: string
  action?: ReactNode
  tone?: "default" | "danger"
  className?: string
}) {
  return (
    <Empty className={cn("gap-5 px-4 py-10", className)}>
      <EmptyHeader className="gap-2">
        <EmptyMedia
          className={cn(
            "size-14 rounded-2xl [&_svg]:size-7",
            tone === "danger"
              ? "bg-destructive/10 text-destructive"
              : "bg-brand-tint text-primary"
          )}
        >
          <Icon icon={icon} />
        </EmptyMedia>
        <EmptyTitle className="text-lg font-bold text-primary">
          {title}
        </EmptyTitle>
        {description && (
          <EmptyDescription className="text-base text-foreground/80">
            {description}
          </EmptyDescription>
        )}
      </EmptyHeader>
      {action && <EmptyContent>{action}</EmptyContent>}
    </Empty>
  )
}
