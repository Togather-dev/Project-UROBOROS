import type {
  Audience,
  SubmissionKind,
  SubmissionStatus,
  SubmissionTab,
} from "@/features/feedbacks/types/submission.types"

/** `undefined` means "both kinds", which is what the list queries expect. */
export const tabToKind = (tab: SubmissionTab): SubmissionKind | undefined =>
  tab === "all" ? undefined : tab

export const SUBMISSION_TABS: {
  value: SubmissionTab
  label: string
  icon: string
}[] = [
  { value: "all", label: "All", icon: "mingcute:layers-line" },
  { value: "feedback", label: "Feedback", icon: "mingcute:chat-3-line" },
  {
    value: "feature_request",
    label: "Requests",
    icon: "mingcute:send-plane-line",
  },
]

/** URL values arrive as arbitrary strings; anything unknown reads as "all". */
export function parseTab(value: string | null): SubmissionTab {
  return value === "feedback" || value === "feature_request" ? value : "all"
}

/** URL values arrive as arbitrary strings; anything else is not a submission. */
export function parseKind(value: string | null): SubmissionKind | null {
  return value === "feedback" || value === "feature_request" ? value : null
}

export const KIND_LABELS: Record<SubmissionKind, string> = {
  feedback: "Feedback",
  feature_request: "Feature request",
}

export const KIND_ICONS: Record<SubmissionKind, string> = {
  feedback: "mingcute:chat-3-line",
  feature_request: "mingcute:send-plane-line",
}

/** The statuses an admin can set, per table, in the order they're shown. */
export const STATUSES_BY_KIND: Record<SubmissionKind, SubmissionStatus[]> = {
  feedback: ["pending", "under_review", "resolved", "closed"],
  feature_request: [
    "pending",
    "under_review",
    "planned",
    "in_progress",
    "implemented",
    "declined",
  ],
}

const STATUS_LABELS: Record<SubmissionStatus, string> = {
  pending: "Pending",
  under_review: "Under review",
  planned: "Planned",
  in_progress: "In progress",
  implemented: "Implemented",
  declined: "Declined",
  resolved: "Resolved",
  closed: "Closed",
}

/** A pending submission reads "New" in the inbox. (Its author sees no pill for it.) */
export function statusLabel(status: string, audience: Audience = "user") {
  if (status === "pending" && audience === "admin") return "New"
  return STATUS_LABELS[status as SubmissionStatus] ?? status
}

/** One line under the status on the author's own view. A pending item has none. */
const STATUS_DESCRIPTIONS: Partial<Record<SubmissionStatus, string>> = {
  under_review: "We're looking into this.",
  planned: "This is on our list to build.",
  in_progress: "We're working on this now.",
  implemented: "This is now available. Thank you for the idea!",
  declined:
    "We've decided not to move forward with this request. The reply below explains why.",
  resolved: "This has been resolved. Thank you for letting us know.",
  closed: "This has been closed.",
}

export function statusDescription(status: string) {
  return STATUS_DESCRIPTIONS[status as SubmissionStatus] ?? null
}

/** The three inbox tiles. The RPC returns per-status counts; the mapping lives here. */
export type StatusBucket = "new" | "in_review" | "completed"

export const BUCKET_ORDER: StatusBucket[] = ["new", "in_review", "completed"]

export const BUCKET_LABELS: Record<StatusBucket, string> = {
  new: "New",
  in_review: "In Review",
  completed: "Completed",
}

const BUCKET_STATUSES: Record<StatusBucket, SubmissionStatus[]> = {
  new: ["pending"],
  in_review: ["under_review", "planned", "in_progress"],
  completed: ["resolved", "closed", "implemented", "declined"],
}

/** Folds per-status counts into the three tile totals. */
export function countByBucket(
  counts: { status: string; n: number }[] | undefined
): Record<StatusBucket, number> {
  const totals: Record<StatusBucket, number> = {
    new: 0,
    in_review: 0,
    completed: 0,
  }
  for (const { status, n } of counts ?? []) {
    const bucket = BUCKET_ORDER.find((b) =>
      BUCKET_STATUSES[b].includes(status as SubmissionStatus)
    )
    if (bucket) totals[bucket] += n
  }
  return totals
}

export type PillVariant = "new" | "review" | "done" | "declined" | "closed"

export function statusVariant(status: string): PillVariant {
  switch (status) {
    case "pending":
      return "new"
    case "under_review":
    case "planned":
    case "in_progress":
      return "review"
    case "resolved":
    case "implemented":
      return "done"
    case "declined":
      return "declined"
    default:
      return "closed"
  }
}

/** Who sent an inbox row. A NULL user is a guest (legacy rows, or a deleted account). */
export function submitterLabel(row: {
  user_id: string | null
  submitter_name: string | null
  submitter_email: string | null
}) {
  const who = row.submitter_name || row.submitter_email
  if (row.user_id) return who || "Member"
  return who ? `Guest · ${who}` : "Guest"
}

export const GUEST_NOTICE =
  "Guest submission: the reply will not be delivered to them."
