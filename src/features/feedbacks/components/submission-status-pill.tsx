import { Badge } from "@/components/ui/badge"
import type { Audience } from "@/features/feedbacks/types/submission.types"
import {
  statusLabel,
  statusVariant,
  type PillVariant,
} from "@/features/feedbacks/utils/submissions"
import { cn } from "@/lib/utils"

const VARIANTS: Record<PillVariant, string> = {
  new: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
  review: "bg-sky-50 text-sky-800 ring-1 ring-sky-200",
  done: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  declined: "bg-destructive/10 text-destructive ring-1 ring-destructive/20",
  closed: "bg-muted text-muted-foreground ring-1 ring-border",
}

interface SubmissionStatusPillProps {
  status: string
  /**
   * "admin" labels a pending item "New". Its author sees no pill at all
   * until someone acts on it.
   */
  audience?: Audience
  className?: string
}

export function SubmissionStatusPill({
  status,
  audience = "user",
  className,
}: SubmissionStatusPillProps) {
  if (audience === "user" && status === "pending") return null

  return (
    <Badge
      className={cn(
        "h-6 shrink-0 px-2.5 text-[11px] font-semibold",
        VARIANTS[statusVariant(status)],
        className
      )}
    >
      {statusLabel(status, audience)}
    </Badge>
  )
}
