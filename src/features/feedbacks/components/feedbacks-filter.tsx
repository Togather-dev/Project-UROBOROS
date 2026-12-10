import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { FeedbackStatus } from "@/features/feedbacks/types/feedbacks.types"
import {
  feedbacksFilterOptions,
  isFeedbackStatus,
} from "@/features/feedbacks/utils"

interface FeedbacksFilterProps {
  selectedStatus: FeedbackStatus
  onSelectedStatusChange: (value: FeedbackStatus) => void
}
export default function FeedbacksFilter({
  selectedStatus,
  onSelectedStatusChange,
}: FeedbacksFilterProps) {
  return (
    <Select
      items={feedbacksFilterOptions}
      value={selectedStatus}
      onValueChange={(value) => {
        if (isFeedbackStatus(value)) {
          onSelectedStatusChange(value)
        }
      }}
    >
      <SelectTrigger className="w-45">
        <SelectValue placeholder="Select status" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {feedbacksFilterOptions.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
