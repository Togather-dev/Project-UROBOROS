import { Spinner } from "@/components/ui/spinner"
import { SubmissionCard } from "@/features/feedbacks/components/submission-card"
import {
  SubmissionListEmpty,
  SubmissionListError,
  SubmissionListSkeleton,
} from "@/features/feedbacks/components/submission-list-states"
import type {
  Audience,
  MySubmission,
  SubmissionKind,
} from "@/features/feedbacks/types/submission.types"
import { useInView } from "@/hooks/use-in-view"

interface SubmissionListProps<T extends MySubmission> {
  rows: T[]
  isPending: boolean
  isError: boolean
  onRetry: () => void
  hasNextPage: boolean
  isFetchingNextPage: boolean
  fetchNextPage: () => void
  audience: Audience
  /** The inbox shows who sent each row. */
  subtitle?: (row: T) => string
  selected: { kind: SubmissionKind | null; id: string | null }
  onSelect: (row: T) => void
  /** e.g. "your submissions". */
  what: string
  emptyTitle: string
  emptyDescription: string
}

/** Cards, loading more as the end scrolls into view. */
export function SubmissionList<T extends MySubmission>({
  rows,
  isPending,
  isError,
  onRetry,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
  audience,
  subtitle,
  selected,
  onSelect,
  what,
  emptyTitle,
  emptyDescription,
}: SubmissionListProps<T>) {
  const sentinel = useInView<HTMLDivElement>(
    () => {
      if (hasNextPage && !isFetchingNextPage) fetchNextPage()
    },
    { enabled: hasNextPage }
  )

  if (isPending) return <SubmissionListSkeleton />
  if (isError) return <SubmissionListError what={what} onRetry={onRetry} />
  if (rows.length === 0) {
    return (
      <SubmissionListEmpty title={emptyTitle} description={emptyDescription} />
    )
  }

  return (
    <>
      <ul className="flex flex-col gap-3">
        {rows.map((row) => (
          <li key={`${row.kind}-${row.id}`}>
            <SubmissionCard
              submission={row}
              audience={audience}
              subtitle={subtitle?.(row)}
              active={selected.kind === row.kind && selected.id === row.id}
              onSelect={() => onSelect(row)}
            />
          </li>
        ))}
      </ul>
      <div ref={sentinel} className="flex justify-center py-4">
        {isFetchingNextPage && <Spinner className="size-5 text-primary" />}
      </div>
    </>
  )
}
