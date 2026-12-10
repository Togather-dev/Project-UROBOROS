import PageLayout from "@/components/layout/page-layout"
import FeedbacksFilter from "@/features/feedbacks/components/feedbacks-filter"
import FeedbackList from "@/features/feedbacks/components/feedback-list"
import type { FeedbackStatus } from "@/features/feedbacks/types/feedbacks.types"
import { useState } from "react"

export default function FeedbacksPage() {
  const [selectedStatus, setSelectedStatus] = useState<FeedbackStatus>("all")

  return (
    <PageLayout
      title="Feedbacks"
      description="Review feedback submitted by the community."
    >
      <div className="flex flex-col gap-6">
        <FeedbacksFilter
          selectedStatus={selectedStatus}
          onSelectedStatusChange={setSelectedStatus}
        />
        <FeedbackList status={selectedStatus} />
      </div>
    </PageLayout>
  )
}
