import { useMemo } from "react"

import PageLayout from "@/components/layout/page-layout"
import { NewSubmissionMenu } from "@/features/feedbacks/components/new-submission-menu"
import {
  ReplyCard,
  SubmissionContent,
  SubmissionDetailPane,
} from "@/features/feedbacks/components/submission-detail"
import { SubmissionFilterTabs } from "@/features/feedbacks/components/submission-filter-tabs"
import { SubmissionList } from "@/features/feedbacks/components/submission-list"
import { SubmissionsSplitView } from "@/features/feedbacks/components/submissions-split-view"
import { useSubmissionSelection } from "@/features/feedbacks/hooks/use-submission-selection"
import { useMySubmissions } from "@/features/feedbacks/hooks/use-submissions"
import type { SubmissionTab } from "@/features/feedbacks/types/submission.types"
import { tabToKind } from "@/features/feedbacks/utils/submissions"

const EMPTY_TITLES: Record<SubmissionTab, string> = {
  all: "Nothing sent yet",
  feedback: "No feedback sent yet",
  feature_request: "No feature requests sent yet",
}

/** Profile › My Submissions: the user's own feedback and requests, with replies. */
export default function MySubmissionsPage() {
  const selection = useSubmissionSelection()
  const query = useMySubmissions(tabToKind(selection.tab))
  const rows = useMemo(() => query.data?.pages.flat() ?? [], [query.data])

  return (
    <PageLayout
      title="My Submissions"
      description="What you've sent, where it stands, and any replies."
      back={{ to: "/profile", label: "Back to profile" }}
      actions={
        <div className="pr-4 md:pr-8">
          <NewSubmissionMenu />
        </div>
      }
      contentClassName="flex overflow-hidden p-0 md:p-0"
    >
      <SubmissionsSplitView
        hasSelection={selection.hasSelection}
        listHeader={
          <SubmissionFilterTabs
            active={selection.tab}
            onChange={selection.setTab}
          />
        }
        list={
          <SubmissionList
            rows={rows}
            isPending={query.isPending}
            isError={query.isError}
            onRetry={() => query.refetch()}
            hasNextPage={query.hasNextPage}
            isFetchingNextPage={query.isFetchingNextPage}
            fetchNextPage={() => query.fetchNextPage()}
            audience="user"
            selected={selection}
            onSelect={(row) => selection.select(row)}
            what="your submissions"
            emptyTitle={EMPTY_TITLES[selection.tab]}
            emptyDescription="What you send from Help & Support shows up here, along with any reply."
          />
        }
        detail={
          <SubmissionDetailPane
            key={`${selection.kind}-${selection.id}`}
            kind={selection.kind}
            id={selection.id}
            onBack={() => selection.select(null)}
          >
            {(submission) => (
              <>
                <SubmissionContent submission={submission} audience="user" />
                <ReplyCard submission={submission} />
              </>
            )}
          </SubmissionDetailPane>
        }
        placeholder="Open a submission"
      />
    </PageLayout>
  )
}
