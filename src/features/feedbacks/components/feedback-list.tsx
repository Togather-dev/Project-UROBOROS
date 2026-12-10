import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from "@/components/ui/attachment"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import FeedbackStatusMenu from "@/features/feedbacks/components/feedback-status-menu"
import FeedbackListSkeleton from "@/features/feedbacks/components/feedback-list-skeleton"
import { useFeedbacks } from "@/features/feedbacks/hooks/use-feedbacks"
import type { FeedbackStatus } from "@/features/feedbacks/types/feedbacks.types"
import {
  formatFeedbackDate,
  getStatusClassName,
  hasAttachmentUrl,
} from "@/features/feedbacks/utils"
import { cn } from "@/lib/utils"

interface FeedbackListProps {
  status: FeedbackStatus
}

export default function FeedbackList({ status }: FeedbackListProps) {
  const { data: feedbacks = [], isLoading, isError } = useFeedbacks(status)

  if (isLoading) {
    return <FeedbackListSkeleton />
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-border p-8 text-center text-destructive">
        Unable to load feedbacks.
      </div>
    )
  }

  if (feedbacks.length === 0) {
    return (
      <div className="rounded-xl border border-border p-8 text-center text-muted-foreground">
        No feedbacks found for this status.
      </div>
    )
  }

  return (
    <div className="grid gap-4">
      {feedbacks.map((feedback) => {
        const attachments = feedback.feedback_files.filter(hasAttachmentUrl)

        return (
          <Card key={feedback.id}>
            <CardHeader>
              <CardTitle>{feedback.subject}</CardTitle>
              <CardDescription className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>{feedback.name?.trim() || "Anonymous"}</span>
                <span aria-hidden="true">•</span>
                <span className="break-all">
                  {feedback.email?.trim() || "No email provided"}
                </span>
                <span aria-hidden="true">•</span>
                <time dateTime={feedback.created_at}>
                  {formatFeedbackDate(feedback.created_at)}
                </time>
              </CardDescription>
              <CardAction className="flex items-center gap-x-2">
                <Badge
                  className={cn(
                    "capitalize",
                    getStatusClassName(feedback.status)
                  )}
                >
                  {feedback.status}
                </Badge>
                <FeedbackStatusMenu
                  feedbackId={feedback.id}
                  status={feedback.status}
                />
              </CardAction>
            </CardHeader>

            <CardContent className="grid gap-4">
              <p className="text-sm leading-relaxed whitespace-pre-wrap text-primary/80">
                {feedback.description?.trim() || "No description provided."}
              </p>

              {attachments.length > 0 && (
                <section className="grid gap-2 border-t pt-4">
                  <h3 className="text-xs font-medium text-muted-foreground">
                    Attachments ({attachments.length})
                  </h3>
                  <AttachmentGroup>
                    {attachments.map((attachment) => (
                      <Attachment key={attachment.id}>
                        <AttachmentMedia variant="image">
                          <img
                            src={attachment.url}
                            alt={
                              attachment.name?.trim() || "Feedback attachment"
                            }
                            loading="lazy"
                          />
                        </AttachmentMedia>
                        <AttachmentContent>
                          <AttachmentTitle>
                            {attachment.name?.trim() || "Attachment"}
                          </AttachmentTitle>
                          <AttachmentDescription>
                            View attachment
                          </AttachmentDescription>
                        </AttachmentContent>
                        <AttachmentTrigger
                          render={
                            <a
                              href={attachment.url}
                              target="_blank"
                              rel="noopener noreferrer"
                            />
                          }
                          aria-label={`Open ${
                            attachment.name?.trim() || "attachment"
                          }`}
                        />
                      </Attachment>
                    ))}
                  </AttachmentGroup>
                </section>
              )}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
