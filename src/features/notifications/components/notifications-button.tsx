import { useState } from "react"
import { Icon } from "@iconify/react"

import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { NotificationsPanel } from "@/features/notifications/components/notifications-panel"
import {
  useClearAllNotifications,
  useUnreadNotificationCount,
} from "@/features/notifications/hooks/use-notifications"

const TITLE_CLASS = "text-lg font-bold text-primary"

function countLabel(count: number) {
  return count > 99 ? "99+" : String(count)
}

function triggerLabel(count: number) {
  return count > 0 ? `Notifications, ${count} unread` : "Notifications"
}

/**
 * Clear all asks first. The confirm sits outside the popover or sheet, which
 * closes on the way, so a click in the dialog can't dismiss the popup under
 * it and take the dialog with it.
 */
function useClearAllConfirm(closePanel: () => void) {
  const [confirming, setConfirming] = useState(false)
  const { mutate: clearAll, isPending } = useClearAllNotifications()

  const request = () => {
    closePanel()
    setConfirming(true)
  }

  const dialog = (
    <ConfirmDialog
      open={confirming}
      onOpenChange={setConfirming}
      title="Clear all notifications?"
      description="This permanently deletes all your notifications. This can't be undone."
      confirmText="Clear all"
      destructive
      isPending={isPending}
      onConfirm={() =>
        clearAll(undefined, { onSettled: () => setConfirming(false) })
      }
    />
  )

  return { request, dialog }
}

/**
 * Desktop sidebar: Staging's white "Notifications" pill with the red unread
 * count. It opens the feed in a popover beside the sidebar.
 */
export function SidebarNotificationsButton() {
  const [open, setOpen] = useState(false)
  const { data: count = 0 } = useUnreadNotificationCount()
  const clear = useClearAllConfirm(() => setOpen(false))

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              className="mb-3 h-11 w-full justify-start gap-2 rounded-full border-0 bg-background py-2 pr-2 pl-4 text-primary shadow-sm ring-1 ring-border/70 hover:bg-background/80 aria-expanded:bg-brand-tint"
            />
          }
          aria-label={triggerLabel(count)}
        >
          <Icon
            icon={
              open ? "mingcute:notification-fill" : "mingcute:notification-line"
            }
            className="size-6"
            aria-hidden="true"
          />
          <span className="flex-1 text-left text-base font-medium">
            Notifications
          </span>
          {count > 0 && (
            <span
              aria-hidden="true"
              className="flex h-7 min-w-7 items-center justify-center rounded-full bg-destructive px-2 text-xs font-semibold text-white tabular-nums"
            >
              {countLabel(count)}
            </span>
          )}
        </PopoverTrigger>
        <PopoverContent
          side="right"
          align="end"
          sideOffset={16}
          className="h-[min(38rem,calc(100dvh-3rem))] w-[26rem] gap-0 overflow-hidden rounded-2xl p-0 shadow-card ring-brand-outline"
        >
          <NotificationsPanel
            title={
              <PopoverTitle className={TITLE_CLASS}>Notifications</PopoverTitle>
            }
            onClose={() => setOpen(false)}
            onRequestClearAll={clear.request}
          />
        </PopoverContent>
      </Popover>
      {clear.dialog}
    </>
  )
}

/** Phone top bar: a bell with the unread count; the feed opens in a sheet. */
export function MobileNotificationsButton() {
  const [open, setOpen] = useState(false)
  const { data: count = 0 } = useUnreadNotificationCount()
  const clear = useClearAllConfirm(() => setOpen(false))

  return (
    <>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon-lg"
              className="relative text-primary"
            />
          }
          aria-label={triggerLabel(count)}
        >
          <Icon
            icon="mingcute:notification-line"
            className="size-5"
            aria-hidden="true"
          />
          {count > 0 && (
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[11px] leading-none font-semibold text-white tabular-nums"
            >
              {countLabel(count)}
            </span>
          )}
        </SheetTrigger>
        <SheetContent
          side="right"
          showCloseButton={false}
          className="w-full gap-0 data-[side=right]:w-full sm:data-[side=right]:max-w-md"
        >
          <SheetDescription className="sr-only">
            Your recent notifications.
          </SheetDescription>
          <NotificationsPanel
            title={
              <SheetTitle className={TITLE_CLASS}>Notifications</SheetTitle>
            }
            onClose={() => setOpen(false)}
            onRequestClearAll={clear.request}
            showCloseButton
          />
        </SheetContent>
      </Sheet>
      {clear.dialog}
    </>
  )
}
