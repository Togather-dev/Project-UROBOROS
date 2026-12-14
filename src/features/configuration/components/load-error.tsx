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

/** A tab's load failure, with a retry. */
export function LoadError({
  title,
  onRetry,
}: {
  title: string
  onRetry: () => void
}) {
  return (
    <Empty className="border border-brand-outline bg-white">
      <EmptyHeader>
        <EmptyMedia
          variant="icon"
          className="bg-destructive/10 text-destructive"
        >
          <Icon icon="mingcute:warning-line" />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>
          Check your connection, then try again.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" onClick={onRetry}>
          <Icon icon="mingcute:refresh-2-line" />
          Try again
        </Button>
      </EmptyContent>
    </Empty>
  )
}
