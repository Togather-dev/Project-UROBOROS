import { useState } from "react"
import { Icon } from "@iconify/react"

import { UserAvatar } from "@/components/common/UserAvatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { AnnouncementFormDialog } from "@/features/announcements/components/announcement-form-dialog"
import { useAnnouncementScope } from "@/features/announcements/context/announcement-scope"
import type { AttachmentType } from "@/features/announcements/utils/attachments"
import { useUser } from "@/hooks/useUser"

/**
 * "Announce something publicly." bar, as on Staging. The input opens the
 * create dialog with no attachment; the photo button opens it ready for images.
 */
export function AnnouncementComposer() {
  const { data: profile } = useUser()
  const scope = useAnnouncementScope()
  const [openWith, setOpenWith] = useState<AttachmentType | null>(null)

  return (
    <>
      <Card className="rounded-[10px] border border-brand-outline bg-white py-0 ring-0">
        <CardContent className="flex items-center gap-2 px-4 py-5 sm:px-8 sm:py-6">
          <UserAvatar person={profile} />
          <button
            type="button"
            onClick={() => setOpenWith("none")}
            className="h-10 min-w-0 flex-1 truncate rounded-full border border-brand-outline bg-brand-surface px-4 text-left text-sm text-primary/50 transition-colors outline-none hover:bg-brand-tint focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {scope.kind === "group"
              ? `Announce to ${scope.groupName}…`
              : "Announce something publicly."}
          </button>
          <Button
            type="button"
            variant="secondary"
            aria-label="Add photos"
            onClick={() => setOpenWith("images")}
            className="h-10 w-14 bg-brand-tint text-primary hover:bg-brand-outline"
          >
            <Icon icon="mingcute:photo-album-fill" className="size-4" />
          </Button>
        </CardContent>
      </Card>

      <AnnouncementFormDialog
        open={openWith !== null}
        onOpenChange={(open) => !open && setOpenWith(null)}
        initialType={openWith ?? "none"}
      />
    </>
  )
}

/** "—— Announcements ——" divider between the composer and the feed. */
export function AnnouncementsDivider() {
  return (
    <div className="flex items-center gap-2 py-1">
      <Separator className="flex-1 bg-brand-outline" />
      <span className="text-sm text-brand-muted">Announcements</span>
      <Separator className="flex-1 bg-brand-outline" />
    </div>
  )
}
