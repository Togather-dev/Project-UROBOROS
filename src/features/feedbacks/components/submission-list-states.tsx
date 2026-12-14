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

export function SubmissionListSkeleton() {
  return (
    <div
      className="flex flex-col gap-3"
      aria-busy="true"
      aria-label="Loading submissions"
    >
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="flex items-start gap-3 rounded-xl border border-brand-outline bg-white p-3.5"
        >
          <Skeleton className="size-10 rounded-xl" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-3 w-1/2" />
          </div>
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
      ))}
    </div>
  )
}

export function SubmissionListEmpty({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <Empty className="border border-dashed border-brand-outline">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon icon="mingcute:inbox-line" />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

export function SubmissionListError({
  what,
  onRetry,
}: {
  /** e.g. "your submissions", "the inbox". */
  what: string
  onRetry: () => void
}) {
  return (
    <Empty className="border border-dashed border-brand-outline">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon icon="mingcute:warning-line" />
        </EmptyMedia>
        <EmptyTitle>Couldn't load {what}</EmptyTitle>
        <EmptyDescription>
          Check your connection and try again.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" onClick={onRetry}>
          Try again
        </Button>
      </EmptyContent>
    </Empty>
  )
}
