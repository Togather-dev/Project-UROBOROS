import { useCallback, useMemo, useState } from "react"
import { Icon } from "@iconify/react"

import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import PageLayout from "@/components/layout/page-layout"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { AdminSubmissionReview } from "@/features/feedbacks/components/admin-submission-review"
import { InboxCountTiles } from "@/features/feedbacks/components/inbox-count-tiles"
import { SubmissionDetailPane } from "@/features/feedbacks/components/submission-detail"
import { SubmissionFilterTabs } from "@/features/feedbacks/components/submission-filter-tabs"
import { SubmissionList } from "@/features/feedbacks/components/submission-list"
import { SubmissionsSplitView } from "@/features/feedbacks/components/submissions-split-view"
import {
  useAdminInbox,
  useAdminInboxCounts,
} from "@/features/feedbacks/hooks/use-admin-submissions"
import { useSubmissionSelection } from "@/features/feedbacks/hooks/use-submission-selection"
import type {
  SubmissionKind,
  SubmissionTab,
} from "@/features/feedbacks/types/submission.types"
import {
  countByBucket,
  submitterLabel,
  tabToKind,
} from "@/features/feedbacks/utils/submissions"
import { PERMISSIONS } from "@/features/permissions/constants"
import { usePermissionChecker } from "@/features/permissions/hooks/use-permissions"
import { useLeaveGuard } from "@/hooks/use-leave-guard"

const DISCARD_COPY = {
  title: "Discard changes?",
  description: "Your status and reply haven't been saved and will be lost.",
  confirmText: "Discard",
}

/**
 * Profile › Management › Feedback & Requests: every submission in the
 * reviewer's scope. Needs `administration.manage_feedback`.
 */
export default function FeedbackInboxPage() {
  const { can, isLoading } = usePermissionChecker()
  const canManage = can(PERMISSIONS.manageFeedback)

  return (
    <PageLayout
      title="Feedback & Requests"
      description="Review feedback and feature requests, and reply."
      back={{ to: "/profile", label: "Back to profile" }}
      contentClassName={canManage ? "flex overflow-hidden p-0 md:p-0" : ""}
    >
      {isLoading ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-20 w-full max-w-md rounded-xl" />
          <Skeleton className="h-64 w-full max-w-md rounded-xl" />
        </div>
      ) : canManage ? (
        <Inbox />
      ) : (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Icon icon="mingcute:lock-line" />
            </EmptyMedia>
            <EmptyTitle>No access</EmptyTitle>
            <EmptyDescription>
              You don't have permission to review feedback. Ask an admin if you
              need access.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </PageLayout>
  )
}

type Pending =
  | { type: "select"; value: { kind: SubmissionKind; id: string } | null }
  | { type: "tab"; value: SubmissionTab }

function Inbox() {
  const selection = useSubmissionSelection()
  const kind = tabToKind(selection.tab)
  const inbox = useAdminInbox(kind)
  const counts = useAdminInboxCounts(kind)
  const rows = useMemo(() => inbox.data?.pages.flat() ?? [], [inbox.data])
  const totals = useMemo(
    () => (counts.data ? countByBucket(counts.data) : undefined),
    [counts.data]
  )

  // Unsaved status/reply edits: ask before opening another submission,
  // switching tab or leaving the page.
  const [dirty, setDirty] = useState(false)
  const [pending, setPending] = useState<Pending | null>(null)
  const onDirtyChange = useCallback((next: boolean) => setDirty(next), [])
  const leaveGuard = useLeaveGuard(dirty, DISCARD_COPY)

  const apply = (action: Pending) => {
    setDirty(false)
    if (action.type === "select") selection.select(action.value)
    else selection.setTab(action.value)
  }
  const request = (action: Pending) => {
    if (dirty) setPending(action)
    else apply(action)
  }

  return (
    <>
      <SubmissionsSplitView
        hasSelection={selection.hasSelection}
        listHeader={
          <>
            <InboxCountTiles counts={totals} />
            <SubmissionFilterTabs
              active={selection.tab}
              onChange={(value) => request({ type: "tab", value })}
            />
          </>
        }
        list={
          <SubmissionList
            rows={rows}
            isPending={inbox.isPending}
            isError={inbox.isError}
            onRetry={() => {
              inbox.refetch()
              counts.refetch()
            }}
            hasNextPage={inbox.hasNextPage}
            isFetchingNextPage={inbox.isFetchingNextPage}
            fetchNextPage={() => inbox.fetchNextPage()}
            audience="admin"
            subtitle={submitterLabel}
            selected={selection}
            onSelect={(row) =>
              request({
                type: "select",
                value: { kind: row.kind, id: row.id },
              })
            }
            what="the inbox"
            emptyTitle="No submissions yet"
            emptyDescription="Feedback and feature requests from members will appear here."
          />
        }
        detail={
          <SubmissionDetailPane
            key={`${selection.kind}-${selection.id}`}
            kind={selection.kind}
            id={selection.id}
            onBack={() => request({ type: "select", value: null })}
          >
            {(submission) => (
              <AdminSubmissionReview
                // Remount on a fresh save so the form starts from it.
                key={`${submission.status}-${submission.adminResponse ?? ""}`}
                submission={submission}
                onDirtyChange={onDirtyChange}
              />
            )}
          </SubmissionDetailPane>
        }
        placeholder="Open a submission"
      />

      <ConfirmDialog
        {...DISCARD_COPY}
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open) setPending(null)
        }}
        cancelText="Keep editing"
        destructive
        onConfirm={() => {
          if (pending) apply(pending)
          setPending(null)
        }}
      />
      <ConfirmDialog {...leaveGuard.confirmProps} />
    </>
  )
}
