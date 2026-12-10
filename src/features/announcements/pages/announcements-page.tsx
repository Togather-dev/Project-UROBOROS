import { Icon } from "@iconify/react"

import PageLayout from "@/components/layout/page-layout"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Spinner } from "@/components/ui/spinner"
import { AnnouncementCard } from "@/features/announcements/components/announcement-card"
import {
  AnnouncementComposer,
  AnnouncementsDivider,
} from "@/features/announcements/components/announcement-composer"
import { AnnouncementDetailDialog } from "@/features/announcements/components/announcement-detail-dialog"
import { AnnouncementsFeedSkeleton } from "@/features/announcements/components/announcements-feed-skeleton"
import { useCanPostAnnouncement } from "@/features/announcements/hooks/use-announcement-permissions"
import {
  useAnnouncementsFeed,
  usePinnedAnnouncements,
} from "@/features/announcements/hooks/use-announcements"
import { useInView } from "@/hooks/use-in-view"

export default function AnnouncementsPage() {
  const canPost = useCanPostAnnouncement()
  const pinned = usePinnedAnnouncements()
  const feed = useAnnouncementsFeed()

  const { hasNextPage, isFetchingNextPage, fetchNextPage } = feed
  const sentinelRef = useInView<HTMLDivElement>(
    () => {
      if (hasNextPage && !isFetchingNextPage) fetchNextPage()
    },
    { enabled: Boolean(hasNextPage) }
  )

  const pinnedItems = pinned.data ?? []
  const feedItems = feed.data?.pages.flat() ?? []
  const isLoading = pinned.isLoading || feed.isLoading
  const isEmpty =
    !isLoading && pinnedItems.length === 0 && feedItems.length === 0

  return (
    <PageLayout
      title="Announcements"
      description="News and updates from across the parish."
      contentClassName="px-2 py-3 sm:p-4 md:p-8"
    >
      <div className="min-h-full md:rounded-xl md:border md:border-brand-outline md:bg-brand-surface md:px-9 md:py-6">
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-3 md:gap-4">
          {canPost && <AnnouncementComposer />}
          <AnnouncementsDivider />

          {isLoading ? (
            <AnnouncementsFeedSkeleton />
          ) : feed.isError ? (
            <Empty className="border border-brand-outline bg-white">
              <EmptyHeader>
                <EmptyTitle>Unable to load announcements</EmptyTitle>
                <EmptyDescription>
                  Check your connection and try again.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button variant="outline" onClick={() => feed.refetch()}>
                  Try again
                </Button>
              </EmptyContent>
            </Empty>
          ) : isEmpty ? (
            <Empty className="border border-brand-outline bg-white">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Icon icon="mingcute:announcement-line" />
                </EmptyMedia>
                <EmptyTitle>No announcements yet</EmptyTitle>
                <EmptyDescription>
                  {canPost
                    ? "Post the first announcement for the parish."
                    : "Check back soon for news from the parish."}
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <>
              {pinnedItems.length > 0 && (
                <section
                  aria-label="Pinned announcements"
                  className="flex flex-col gap-3 md:gap-4"
                >
                  {pinnedItems.map((announcement) => (
                    <AnnouncementCard
                      key={announcement.id}
                      announcement={announcement}
                      className="border-primary/25"
                    />
                  ))}
                </section>
              )}

              {feedItems.map((announcement) => (
                <AnnouncementCard
                  key={announcement.id}
                  announcement={announcement}
                />
              ))}

              <div ref={sentinelRef} className="flex justify-center py-2">
                {isFetchingNextPage && <Spinner className="text-primary" />}
                {!hasNextPage && feedItems.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    You're all caught up.
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <AnnouncementDetailDialog />
    </PageLayout>
  )
}
