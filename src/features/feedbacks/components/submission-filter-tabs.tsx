import { Icon } from "@iconify/react"

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { SubmissionTab } from "@/features/feedbacks/types/submission.types"
import { SUBMISSION_TABS } from "@/features/feedbacks/utils/submissions"

interface SubmissionFilterTabsProps {
  active: SubmissionTab
  onChange: (tab: SubmissionTab) => void
}

/** All / Feedback / Requests, shared by both lists. */
export function SubmissionFilterTabs({
  active,
  onChange,
}: SubmissionFilterTabsProps) {
  return (
    <Tabs
      value={active}
      onValueChange={(value) => onChange(value as SubmissionTab)}
    >
      <TabsList className="w-full group-data-horizontal/tabs:h-10">
        {SUBMISSION_TABS.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value} className="flex-1">
            <Icon icon={tab.icon} />
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}
