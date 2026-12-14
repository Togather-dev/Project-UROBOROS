import { Icon } from "@iconify/react"

import { SubmissionStatusPill } from "@/features/feedbacks/components/submission-status-pill"
import type {
  Audience,
  MySubmission,
} from "@/features/feedbacks/types/submission.types"
import { KIND_ICONS, KIND_LABELS } from "@/features/feedbacks/utils/submissions"
import { formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"

interface SubmissionCardProps {
  submission: MySubmission
  /** The inbox passes who sent it; the author's own list leaves it out. */
  subtitle?: string
  audience?: Audience
  active?: boolean
  onSelect: () => void
}

/** One row of either list: type, title, date, sender and status. */
export function SubmissionCard({
  submission,
  subtitle,
  audience = "user",
  active = false,
  onSelect,
}: SubmissionCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={active ? "true" : undefined}
      className={cn(
        "flex w-full items-start gap-3 rounded-xl border border-brand-outline bg-white p-3.5 text-left shadow-card transition-colors outline-none hover:border-primary/30 focus-visible:ring-3 focus-visible:ring-ring/50",
        active && "border-primary/40 bg-brand-surface ring-1 ring-primary/20"
      )}
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-tint text-primary">
        <Icon icon={KIND_ICONS[submission.kind]} className="size-5" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="line-clamp-2 font-medium text-primary">
          {submission.title}
        </span>
        <span className="truncate text-sm text-muted-foreground">
          {KIND_LABELS[submission.kind]} · {formatDate(submission.created_at)}
        </span>
        {(subtitle || submission.has_attachments) && (
          <span className="flex min-w-0 items-center gap-2 text-sm text-primary/80">
            {subtitle && <span className="truncate">{subtitle}</span>}
            {submission.has_attachments && (
              <Icon
                icon="mingcute:attachment-2-line"
                className="size-4 shrink-0 text-muted-foreground"
                aria-label="Has attachments"
              />
            )}
          </span>
        )}
      </span>
      <SubmissionStatusPill status={submission.status} audience={audience} />
    </button>
  )
}
