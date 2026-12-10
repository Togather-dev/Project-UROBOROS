import { useLayoutEffect, useRef, useState } from "react"
import { Icon } from "@iconify/react"
import { Link } from "react-router-dom"

import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { LinkifiedText } from "@/components/common/LinkifiedText"
import { UserAvatar } from "@/components/common/UserAvatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { ROLE_LABELS } from "@/constants/roles"
import { AnnouncementComments } from "@/features/announcements/components/announcement-comments"
import {
  announcementLink,
  scopedPin,
  useAnnouncementScope,
} from "@/features/announcements/context/announcement-scope"
import { AnnouncementFormDialog } from "@/features/announcements/components/announcement-form-dialog"
import { AnnouncementMedia } from "@/features/announcements/components/announcement-media"
import { LikersDialog } from "@/features/announcements/components/likers-dialog"
import { PinAnnouncementDialog } from "@/features/announcements/components/pin-announcement-dialog"
import { embeddedCount } from "@/features/announcements/hooks/announcement-keys"
import {
  useMyLikedAnnouncementIds,
  useToggleLike,
} from "@/features/announcements/hooks/use-announcement-likes"
import { useAnnouncementPermissions } from "@/features/announcements/hooks/use-announcement-permissions"
import {
  useDeleteAnnouncement,
  useUnpinAnnouncement,
} from "@/features/announcements/hooks/use-announcements"
import type { Announcement } from "@/features/announcements/types/announcement.types"
import { formatDateTime, fullName, timeAgo } from "@/lib/format"
import { cn } from "@/lib/utils"

type OpenPanel = "edit" | "delete" | "pin" | "likers" | null

interface AnnouncementCardProps {
  announcement: Announcement
  className?: string
  /** When set, shows a close button in the header (used by the detail dialog). */
  onClose?: () => void
}

const plural = (count: number, word: string) =>
  `${count} ${count === 1 ? word : `${word}s`}`

export function AnnouncementCard({
  announcement,
  className,
  onClose,
}: AnnouncementCardProps) {
  const [panel, setPanel] = useState<OpenPanel>(null)
  const [commentsOpen, setCommentsOpen] = useState(false)
  const [focusComposer, setFocusComposer] = useState(false)
  const closePanel = (open: boolean) => !open && setPanel(null)

  const scope = useAnnouncementScope()
  const pin = scopedPin(announcement, scope)
  const { canEdit, canDelete, canPin } = useAnnouncementPermissions(
    announcement.user_id
  )
  const { data: likedIds } = useMyLikedAnnouncementIds()
  const toggleLike = useToggleLike()
  const deleteMutation = useDeleteAnnouncement()
  const unpinMutation = useUnpinAnnouncement()

  const liked = likedIds?.has(announcement.id) ?? false
  const likeCount = embeddedCount(announcement.announcement_likes)
  const commentCount = embeddedCount(announcement.comments)
  const author = announcement.author
  const hasMenu = canEdit || canDelete || canPin
  const hasStats = likeCount > 0 || commentCount > 0

  const openComments = (focus: boolean) => {
    setFocusComposer(focus)
    setCommentsOpen((open) => (focus ? true : !open))
  }

  return (
    <Card
      className={cn(
        "gap-0 border border-brand-outline bg-white py-0 shadow-xs ring-0",
        className
      )}
    >
      {pin && (
        <div className="flex items-center gap-1.5 border-b border-brand-outline bg-brand-surface/60 px-4 py-2 text-xs font-medium text-primary/70">
          <Icon icon="mingcute:pin-2-fill" className="size-3.5" />
          Pinned
        </div>
      )}

      {/* Header */}
      <div className="flex items-start gap-3 px-4 pt-4">
        <UserAvatar person={author} size="lg" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate font-semibold text-primary">
              {fullName(author)}
            </span>
            {author?.role && (
              <Badge
                variant="secondary"
                className="h-[18px] shrink-0 px-1.5 text-[11px]"
              >
                {ROLE_LABELS[author.role]}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Link
                    to={announcementLink(announcement.id, scope)}
                    className="hover:text-primary hover:underline"
                  />
                }
              >
                {timeAgo(announcement.created_at)}
              </TooltipTrigger>
              <TooltipContent>
                {formatDateTime(announcement.created_at)}
              </TooltipContent>
            </Tooltip>
            <span aria-hidden>·</span>
            {scope.kind === "group" ? (
              <Icon
                icon="mingcute:group-2-line"
                className="size-3.5"
                aria-label={`${scope.groupName} members`}
              />
            ) : (
              <Icon
                icon="mingcute:earth-2-line"
                className="size-3.5"
                aria-label="Public"
              />
            )}
          </div>
        </div>

        {hasMenu && (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Announcement actions"
                  className="-mr-1 shrink-0 text-muted-foreground"
                />
              }
            >
              <Icon icon="mingcute:more-2-fill" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              {canEdit && (
                <DropdownMenuItem onClick={() => setPanel("edit")}>
                  <Icon icon="mingcute:edit-2-line" />
                  Edit
                </DropdownMenuItem>
              )}
              {canPin && (
                <DropdownMenuItem onClick={() => setPanel("pin")}>
                  <Icon icon="mingcute:pin-2-line" />
                  {pin ? `Edit pin (#${pin.position})` : "Pin"}
                </DropdownMenuItem>
              )}
              {canPin && pin && (
                <DropdownMenuItem
                  disabled={unpinMutation.isPending}
                  onClick={() => unpinMutation.mutate(announcement.id)}
                >
                  <Icon icon="mingcute:unlink-2-line" />
                  Unpin
                </DropdownMenuItem>
              )}
              {canDelete && (
                <>
                  {(canEdit || canPin) && <DropdownMenuSeparator />}
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => setPanel("delete")}
                  >
                    <Icon icon="mingcute:delete-2-line" />
                    Delete
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        {onClose && (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Close"
            onClick={onClose}
            className="-mr-1 shrink-0 text-muted-foreground"
          >
            <Icon icon="mingcute:close-line" className="size-[18px]" />
          </Button>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-col gap-2 px-4 pt-3 pb-3">
        <h2 className="text-lg leading-snug font-semibold text-primary">
          {announcement.title}
        </h2>
        <ExpandableText text={announcement.content} />
      </div>

      {announcement.announcement_files.length > 0 && (
        <div className="pb-3 sm:px-4">
          <AnnouncementMedia files={announcement.announcement_files} />
        </div>
      )}

      {/* Stats */}
      {hasStats && (
        <div className="flex items-center justify-between gap-2 px-4 pb-2 text-xs text-muted-foreground">
          {likeCount > 0 ? (
            <button
              type="button"
              onClick={() => setPanel("likers")}
              className="flex items-center gap-1.5 rounded-sm outline-none hover:text-primary hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className="flex size-[18px] items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Icon icon="mingcute:thumb-up-2-fill" className="size-2.5" />
              </span>
              {plural(likeCount, "like")}
            </button>
          ) : (
            <span />
          )}
          {commentCount > 0 && (
            <button
              type="button"
              onClick={() => openComments(false)}
              className="rounded-sm outline-none hover:text-primary hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {plural(commentCount, "comment")}
            </button>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="mx-2 grid grid-cols-2 gap-1 border-t border-brand-outline py-1 sm:mx-4">
        <Button
          variant="ghost"
          aria-pressed={liked}
          aria-label={liked ? "Unlike" : "Like"}
          className={cn(
            "h-10 text-muted-foreground transition-transform hover:bg-brand-surface hover:text-primary active:scale-95",
            liked && "font-semibold text-primary"
          )}
          onClick={() =>
            toggleLike.mutate({ announcementId: announcement.id, liked })
          }
        >
          <Icon
            icon={
              liked ? "mingcute:thumb-up-2-fill" : "mingcute:thumb-up-2-line"
            }
            className="size-[18px]"
          />
          Like
        </Button>
        <Button
          variant="ghost"
          aria-expanded={commentsOpen}
          className={cn(
            "h-10 text-muted-foreground hover:bg-brand-surface hover:text-primary active:scale-95",
            "aria-expanded:bg-brand-surface aria-expanded:text-primary"
          )}
          onClick={() => openComments(true)}
        >
          <Icon icon="mingcute:chat-3-line" className="size-[18px]" />
          Comment
        </Button>
      </div>

      {commentsOpen && (
        <AnnouncementComments
          announcementId={announcement.id}
          autoFocus={focusComposer}
          className="mx-2 border-t border-brand-outline px-2 sm:mx-4 sm:px-0"
        />
      )}

      {canEdit && (
        <AnnouncementFormDialog
          open={panel === "edit"}
          onOpenChange={closePanel}
          announcement={announcement}
        />
      )}
      {canPin && (
        <PinAnnouncementDialog
          announcement={announcement}
          open={panel === "pin"}
          onOpenChange={closePanel}
        />
      )}
      {canDelete && (
        <ConfirmDialog
          open={panel === "delete"}
          onOpenChange={closePanel}
          title="Delete announcement?"
          description="This announcement, its attachments, likes and comments will be permanently removed."
          confirmText="Delete"
          destructive
          isPending={deleteMutation.isPending}
          onConfirm={() =>
            deleteMutation.mutate(announcement.id, {
              onSuccess: () => setPanel(null),
            })
          }
        />
      )}
      <LikersDialog
        announcementId={announcement.id}
        open={panel === "likers"}
        onOpenChange={closePanel}
      />
    </Card>
  )
}

/** Body text clamped to 6 lines with a "See more" toggle when it overflows. */
function ExpandableText({ text }: { text: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = useState(false)
  const [overflowing, setOverflowing] = useState(false)

  useLayoutEffect(() => {
    const element = ref.current
    if (!element || expanded) return
    const measure = () =>
      setOverflowing(element.scrollHeight > element.clientHeight + 1)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [text, expanded])

  return (
    <div className="flex flex-col items-start gap-1">
      <div ref={ref} className={cn(!expanded && "line-clamp-6")}>
        <LinkifiedText
          text={text}
          className="text-[15px] leading-relaxed text-foreground/90"
        />
      </div>
      {(overflowing || expanded) && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          className="rounded-sm text-sm font-semibold text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {expanded ? "See less" : "See more"}
        </button>
      )}
    </div>
  )
}
