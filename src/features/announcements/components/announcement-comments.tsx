import { useState, type FormEvent } from "react"
import { Icon } from "@iconify/react"

import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { LinkifiedText } from "@/components/common/LinkifiedText"
import { UserAvatar } from "@/components/common/UserAvatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { useCommentPermissions } from "@/features/announcements/hooks/use-announcement-permissions"
import {
  useComments,
  useCreateComment,
  useDeleteComment,
  useUpdateComment,
} from "@/features/announcements/hooks/use-comments"
import type { Comment } from "@/features/announcements/types/announcement.types"
import { useUser } from "@/hooks/useUser"
import { fullName, timeAgo } from "@/lib/format"
import { cn } from "@/lib/utils"

const MAX_COMMENT_LENGTH = 2000

interface AnnouncementCommentsProps {
  announcementId: string
  autoFocus?: boolean
  className?: string
}

/**
 * Comment thread shown inline under an announcement: composer first, then
 * comments newest-first with "View more comments" for older pages.
 */
export function AnnouncementComments({
  announcementId,
  autoFocus,
  className,
}: AnnouncementCommentsProps) {
  const {
    data,
    isLoading,
    isError,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useComments(announcementId, true)
  const comments = data?.pages.flat() ?? []

  return (
    <div className={cn("flex flex-col gap-4 px-4 pt-3 pb-4", className)}>
      <CommentComposer announcementId={announcementId} autoFocus={autoFocus} />

      {isLoading ? (
        <div className="flex flex-col gap-3" aria-busy="true">
          {Array.from({ length: 2 }, (_, i) => (
            <div key={i} className="flex gap-2.5">
              <Skeleton className="size-8 shrink-0 rounded-full" />
              <Skeleton className="h-14 w-full max-w-72 rounded-2xl" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <p className="text-center text-sm text-destructive">
          Unable to load comments.
        </p>
      ) : comments.length === 0 ? (
        <p className="py-1 text-center text-sm text-muted-foreground">
          No comments yet. Start the conversation.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              announcementId={announcementId}
            />
          ))}
        </ul>
      )}

      {hasNextPage && (
        <Button
          variant="ghost"
          size="sm"
          className="self-start text-primary"
          disabled={isFetchingNextPage}
          onClick={() => fetchNextPage()}
        >
          {isFetchingNextPage && <Spinner />}
          View more comments
        </Button>
      )}
    </div>
  )
}

function CommentComposer({
  announcementId,
  autoFocus,
}: {
  announcementId: string
  autoFocus?: boolean
}) {
  const { data: profile } = useUser()
  const [content, setContent] = useState("")
  const createComment = useCreateComment(announcementId)
  const trimmed = content.trim()

  const submit = (event?: FormEvent) => {
    event?.preventDefault()
    if (!trimmed || createComment.isPending) return
    createComment.mutate(trimmed, { onSuccess: () => setContent("") })
  }

  return (
    <form onSubmit={submit} className="flex items-start gap-2.5">
      <UserAvatar person={profile} className="mt-0.5" />
      <InputGroup className="flex-1 rounded-3xl border-brand-outline bg-brand-surface has-disabled:bg-brand-surface has-disabled:opacity-100 has-[[data-slot=input-group-control]:focus-visible]:border-primary/40 has-[[data-slot=input-group-control]:focus-visible]:bg-white has-[[data-slot=input-group-control]:focus-visible]:ring-3 has-[[data-slot=input-group-control]:focus-visible]:ring-primary/10">
        <InputGroupTextarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault()
              submit()
            }
          }}
          maxLength={MAX_COMMENT_LENGTH}
          placeholder="Write a comment..."
          aria-label="Write a comment"
          className="max-h-32 min-h-10 px-4 placeholder:text-muted-foreground disabled:opacity-60"
          rows={1}
          autoFocus={autoFocus}
          disabled={createComment.isPending}
        />
        <InputGroupAddon align="inline-end" className="self-end pb-2">
          <InputGroupButton
            type="submit"
            size="icon-xs"
            aria-label="Send comment"
            className={cn(trimmed && "text-primary")}
            disabled={!trimmed || createComment.isPending}
          >
            {createComment.isPending ? (
              <Spinner />
            ) : (
              <Icon icon="mingcute:send-plane-fill" />
            )}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </form>
  )
}

function CommentItem({
  comment,
  announcementId,
}: {
  comment: Comment
  announcementId: string
}) {
  const canManage = useCommentPermissions()(comment.user_id)
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(comment.content)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const updateComment = useUpdateComment(announcementId)
  const deleteComment = useDeleteComment(announcementId)

  const saveEdit = () => {
    const trimmed = draft.trim()
    if (!trimmed) return
    if (trimmed === comment.content) {
      setIsEditing(false)
      return
    }
    updateComment.mutate(
      { id: comment.id, content: trimmed },
      { onSuccess: () => setIsEditing(false) }
    )
  }

  return (
    <li className="flex gap-2.5">
      <UserAvatar person={comment.author} className="mt-0.5" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="min-w-0 rounded-2xl bg-brand-surface px-3.5 py-2.5">
          <div className="flex items-start justify-between gap-2">
            <p className="min-w-0 truncate text-[13px] font-semibold text-primary">
              {fullName(comment.author)}
            </p>

            {canManage && !isEditing && (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      aria-label="Comment actions"
                      className="-mt-0.5 -mr-1.5 shrink-0 text-muted-foreground hover:bg-brand-tint"
                    />
                  }
                >
                  <Icon icon="mingcute:more-1-fill" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onClick={() => {
                      setDraft(comment.content)
                      setIsEditing(true)
                    }}
                  >
                    <Icon icon="mingcute:edit-2-line" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => setConfirmDelete(true)}
                  >
                    <Icon icon="mingcute:delete-2-line" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          {isEditing ? (
            <div className="mt-2 flex flex-col gap-2">
              <Textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                maxLength={MAX_COMMENT_LENGTH}
                aria-label="Edit comment"
                className="min-h-20 bg-background"
                autoFocus
              />
              <div className="flex justify-end gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsEditing(false)}
                  disabled={updateComment.isPending}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={saveEdit}
                  disabled={!draft.trim() || updateComment.isPending}
                >
                  {updateComment.isPending && <Spinner />}
                  Save
                </Button>
              </div>
            </div>
          ) : (
            <LinkifiedText
              text={comment.content}
              className="mt-0.5 text-sm leading-relaxed text-foreground/90"
            />
          )}
        </div>

        <p className="px-3.5 text-[11px] text-muted-foreground">
          {timeAgo(comment.created_at)}
          {comment.edited && " · Edited"}
        </p>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete comment?"
        description="This comment will be permanently removed."
        confirmText="Delete"
        destructive
        isPending={deleteComment.isPending}
        onConfirm={() =>
          deleteComment.mutate(comment.id, {
            onSuccess: () => setConfirmDelete(false),
          })
        }
      />
    </li>
  )
}
