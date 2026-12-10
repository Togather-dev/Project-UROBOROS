import { useSearchParams } from "react-router-dom"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { AnnouncementCard } from "@/features/announcements/components/announcement-card"
import { useAnnouncement } from "@/features/announcements/hooks/use-announcements"

const PARAM = "announcementId"

/**
 * Opens one announcement from `?announcementId=`, the link that notifications
 * and timestamps use. Closing it clears the param.
 */
export function AnnouncementDetailDialog() {
  const [searchParams, setSearchParams] = useSearchParams()
  const announcementId = searchParams.get(PARAM)
  const {
    data: announcement,
    isLoading,
    isError,
  } = useAnnouncement(announcementId)

  const close = () =>
    setSearchParams(
      (params) => {
        params.delete(PARAM)
        return params
      },
      { replace: true }
    )

  return (
    <Dialog
      open={Boolean(announcementId)}
      onOpenChange={(open) => !open && close()}
    >
      <DialogContent
        className="max-h-[90dvh] overflow-y-auto bg-transparent p-0 ring-0 sm:max-w-2xl"
        showCloseButton={false}
      >
        <DialogTitle className="sr-only">
          {announcement?.title ?? "Announcement"}
        </DialogTitle>
        {isLoading ? (
          <Skeleton className="h-64 w-full rounded-xl" />
        ) : isError || !announcement ? (
          <Empty className="rounded-xl bg-card">
            <EmptyHeader>
              <EmptyTitle>Announcement not found</EmptyTitle>
              <EmptyDescription>
                It may have been deleted, or you don't have access to it.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="outline" onClick={close}>
                Close
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <AnnouncementCard announcement={announcement} onClose={close} />
        )}
      </DialogContent>
    </Dialog>
  )
}
