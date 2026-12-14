import type { ReactNode } from "react"
import { Icon } from "@iconify/react"

import { UserAvatar } from "@/components/common/UserAvatar"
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
import { SubmissionAttachments } from "@/features/feedbacks/components/submission-attachments"
import { SubmissionStatusPill } from "@/features/feedbacks/components/submission-status-pill"
import { useSubmission } from "@/features/feedbacks/hooks/use-submissions"
import type {
  Submission,
  SubmissionKind,
} from "@/features/feedbacks/types/submission.types"
import {
  KIND_ICONS,
  KIND_LABELS,
  statusDescription,
} from "@/features/feedbacks/utils/submissions"
import { formatDate, fullName } from "@/lib/format"

interface DetailPaneProps {
  kind: SubmissionKind | null
  id: string | null
  /** Back to the list, below `lg` where only one pane shows. */
  onBack: () => void
  /** Renders the loaded submission. */
  children: (submission: Submission) => ReactNode
}

/**
 * Loads one submission and handles its loading, error and "gone" states. A
 * notification can outlive the row it points at, so "gone" is ordinary.
 */
export function SubmissionDetailPane({
  kind,
  id,
  onBack,
  children,
}: DetailPaneProps) {
  const { data, isLoading, isError, refetch } = useSubmission(kind, id)

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center gap-2 border-b border-brand-outline px-4 py-3 md:px-6">
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="Back to list"
          className="-ml-2 lg:hidden"
          onClick={onBack}
        >
          <Icon icon="mingcute:left-line" className="size-5" />
        </Button>
        {kind && (
          <span className="flex size-8 items-center justify-center rounded-lg bg-brand-tint text-primary">
            <Icon icon={KIND_ICONS[kind]} className="size-4" />
          </span>
        )}
        <h2 className="text-lg font-semibold text-primary">
          {kind ? KIND_LABELS[kind] : "Submission"}
        </h2>
      </div>

      <div className="relative min-h-0 flex-1 overflow-y-auto">
        {isLoading ? (
          <div
            className="mx-auto flex max-w-2xl flex-col gap-4 p-4 md:p-6"
            aria-busy="true"
          >
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-32 w-full rounded-xl" />
          </div>
        ) : isError ? (
          <DetailMessage
            icon="mingcute:warning-line"
            title="Couldn't load this submission"
            description="Check your connection and try again."
            action={
              <Button variant="outline" onClick={() => refetch()}>
                Try again
              </Button>
            }
          />
        ) : !data ? (
          <DetailMessage
            icon="mingcute:inbox-line"
            title="This submission is no longer available"
            description="It may have been removed."
          />
        ) : (
          <div className="mx-auto flex max-w-2xl flex-col gap-6 p-4 md:p-6">
            {children(data)}
          </div>
        )}
      </div>
    </div>
  )
}

function DetailMessage({
  icon,
  title,
  description,
  action,
}: {
  icon: string
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <Empty className="h-full">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon icon={icon} />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      {action && <EmptyContent>{action}</EmptyContent>}
    </Empty>
  )
}

/** Title, date, what was sent, and (for the author) where it stands. */
export function SubmissionContent({
  submission,
  audience,
}: {
  submission: Submission
  audience: "user" | "admin"
}) {
  const note = audience === "user" ? statusDescription(submission.status) : null

  return (
    <article className="flex flex-col gap-4">
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {audience === "user" && (
            <SubmissionStatusPill status={submission.status} />
          )}
          <time
            dateTime={submission.createdAt}
            className="text-sm text-muted-foreground"
          >
            Sent {formatDate(submission.createdAt)}
          </time>
        </div>
        <h3 className="text-xl font-semibold text-primary">
          {submission.title}
        </h3>
      </header>

      {note && (
        <p className="flex items-start gap-2 rounded-xl bg-brand-surface px-4 py-3 text-primary">
          <Icon
            icon="mingcute:information-line"
            className="mt-0.5 size-5 shrink-0"
          />
          {note}
        </p>
      )}

      {/* Feedback can be just a subject, so there may be no description. */}
      {submission.description && (
        <p className="leading-relaxed whitespace-pre-wrap text-primary/90">
          {submission.description}
        </p>
      )}

      {submission.reason && (
        <div className="flex flex-col gap-1">
          <h4 className="text-sm font-semibold tracking-wide text-primary/70 uppercase">
            Why this would help
          </h4>
          <p className="leading-relaxed whitespace-pre-wrap text-primary/90">
            {submission.reason}
          </p>
        </div>
      )}

      <SubmissionAttachments
        submissionId={submission.id}
        files={submission.files}
      />
    </article>
  )
}

/** The latest reply, as the author sees it, signed by who wrote it. */
export function ReplyCard({ submission }: { submission: Submission }) {
  const { adminResponse, respondedAt, responder } = submission
  if (!adminResponse) return null

  const name = fullName(responder, "")
  const role = responder?.role
    ? responder.role.charAt(0).toUpperCase() + responder.role.slice(1)
    : null

  return (
    <section
      aria-label="Reply"
      className="flex flex-col gap-3 rounded-2xl border border-brand-outline bg-brand-surface p-4"
    >
      <div className="flex items-center gap-3">
        {name ? (
          <>
            <UserAvatar person={responder} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-primary">{name}</p>
              {role && <p className="text-sm text-muted-foreground">{role}</p>}
            </div>
          </>
        ) : (
          <p className="flex-1 font-medium text-primary">Reply from the team</p>
        )}
        {respondedAt && (
          <time
            dateTime={respondedAt}
            className="shrink-0 text-sm text-muted-foreground"
          >
            {formatDate(respondedAt)}
          </time>
        )}
      </div>
      <p className="leading-relaxed whitespace-pre-wrap text-primary">
        {adminResponse}
      </p>
    </section>
  )
}
