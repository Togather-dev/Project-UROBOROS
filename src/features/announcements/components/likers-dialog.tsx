import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Skeleton } from "@/components/ui/skeleton"
import { UserAvatar } from "@/components/common/UserAvatar"
import { ROLE_LABELS } from "@/constants/roles"
import { useAnnouncementLikers } from "@/features/announcements/hooks/use-announcement-likes"
import { fullName, timeAgo } from "@/lib/format"

interface LikersDialogProps {
  announcementId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function LikersDialog({
  announcementId,
  open,
  onOpenChange,
}: LikersDialogProps) {
  const {
    data: likers = [],
    isLoading,
    isError,
  } = useAnnouncementLikers(announcementId, open)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 py-5 text-primary sm:max-w-md">
        <DialogHeader className="border-b px-6 pb-4">
          <DialogTitle>Likes</DialogTitle>
          <DialogDescription className="text-xs">
            People who liked this announcement.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[60dvh] px-4">
          {isLoading ? (
            <div className="flex flex-col gap-3 p-2">
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="size-8 rounded-full" />
                  <Skeleton className="h-4 w-40" />
                </div>
              ))}
            </div>
          ) : isError ? (
            <p className="p-4 text-center text-sm text-destructive">
              Unable to load likes.
            </p>
          ) : likers.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyTitle>No likes yet</EmptyTitle>
                <EmptyDescription>Be the first to like this.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <ItemGroup className="gap-1">
              {likers.map((liker) => (
                <Item key={liker.id} size="sm">
                  <ItemMedia>
                    <UserAvatar person={liker.user} />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>{fullName(liker.user)}</ItemTitle>
                    <ItemDescription>
                      {liker.user?.role ? ROLE_LABELS[liker.user.role] : null}
                      {" · "}
                      {timeAgo(liker.created_at)}
                    </ItemDescription>
                  </ItemContent>
                </Item>
              ))}
            </ItemGroup>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
