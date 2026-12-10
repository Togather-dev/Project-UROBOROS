import { format, parseISO } from "date-fns"

import type {
  FeedbackFile,
  FeedbackStatus,
  PersistedFeedbackStatus,
} from "@/features/feedbacks/types/feedbacks.types"

export const feedbacksFilterOptions: {
  label: string
  value: FeedbackStatus
}[] = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Resolved", value: "resolved" },
]

export function isFeedbackStatus(
  value: string | null
): value is FeedbackStatus {
  return feedbacksFilterOptions.some((option) => option.value === value)
}

export function formatFeedbackDate(date: string) {
  return format(parseISO(date), "MMMM d, yyyy")
}

export function getStatusClassName(status: PersistedFeedbackStatus) {
  return status === "resolved"
    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
    : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
}

export function hasAttachmentUrl(
  file: FeedbackFile
): file is FeedbackFile & { url: string } {
  return Boolean(file.url)
}
