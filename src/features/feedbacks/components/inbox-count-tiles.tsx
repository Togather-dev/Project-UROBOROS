import {
  BUCKET_LABELS,
  BUCKET_ORDER,
  type StatusBucket,
} from "@/features/feedbacks/utils/submissions"
import { cn } from "@/lib/utils"

const ACCENT: Record<StatusBucket, string> = {
  new: "bg-amber-500",
  in_review: "bg-sky-500",
  completed: "bg-emerald-500",
}

/** New / In Review / Completed totals for the active tab. Display only. */
export function InboxCountTiles({
  counts,
}: {
  /** `undefined` while loading; the tiles show a dash. */
  counts: Record<StatusBucket, number> | undefined
}) {
  return (
    <dl className="grid grid-cols-3 gap-2">
      {BUCKET_ORDER.map((bucket) => (
        <div
          key={bucket}
          className="flex flex-col gap-1 rounded-xl border border-brand-outline bg-white px-3 py-2.5"
        >
          <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <span className={cn("size-2 rounded-full", ACCENT[bucket])} />
            {BUCKET_LABELS[bucket]}
          </dt>
          <dd className="text-2xl font-bold text-primary tabular-nums">
            {counts?.[bucket] ?? "–"}
          </dd>
        </div>
      ))}
    </dl>
  )
}
