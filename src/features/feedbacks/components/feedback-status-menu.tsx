import { Icon } from "@iconify/react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useUpdateFeedbackStatus } from "@/features/feedbacks/hooks/use-update-feedback-status"
import type { PersistedFeedbackStatus } from "@/features/feedbacks/types/feedbacks.types"

interface FeedbackStatusMenuProps {
  feedbackId: string
  status: PersistedFeedbackStatus
}

export default function FeedbackStatusMenu({
  feedbackId,
  status,
}: FeedbackStatusMenuProps) {
  const { mutate: updateStatus, isPending } = useUpdateFeedbackStatus()
  const nextStatus: PersistedFeedbackStatus =
    status === "pending" ? "resolved" : "pending"
  const actionLabel =
    nextStatus === "resolved" ? "Mark as Resolved" : "Mark as Pending"

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button type="button" variant="ghost" size="icon-xs" />}
        aria-label="Open feedback actions"
        disabled={isPending}
      >
        <Icon
          icon={isPending ? "mingcute:loading-3-line" : "mingcute:more-2-line"}
          className={`size-4 ${isPending ? "animate-spin" : undefined}`}
          aria-hidden="true"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          <DropdownMenuItem
            disabled={isPending}
            onClick={() => updateStatus({ feedbackId, status: nextStatus })}
          >
            {actionLabel}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
