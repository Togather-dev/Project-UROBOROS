import { useEffect, useRef, useState } from "react"
import { Icon } from "@iconify/react"
import QRCode from "qrcode"
import { createPortal } from "react-dom"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  useEventQrStatus,
  useEventQrToken,
  useSecondsLeft,
} from "@/features/events/hooks/use-event-qr"
import type { EventDetail, QrType } from "@/features/events/types/event.types"
import {
  formatEventTime,
  formatLongDate,
  formatShortDate,
} from "@/features/events/utils/event-dates"
import {
  qrErrorMessage,
  qrImageFileName,
} from "@/features/events/utils/event.utils"
import { cn } from "@/lib/utils"

interface CheckInCodeDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  event: EventDetail
}

/**
 * The code people scan with the Saint Laurence app to mark themselves
 * present. Admins can print one that works all day; organisers show one on
 * screen that changes every 30 seconds, so a photo of it can't be reused.
 */
export function CheckInCodeDialog({
  open,
  onOpenChange,
  event,
}: CheckInCodeDialogProps) {
  const [presenting, setPresenting] = useState(false)
  const status = useEventQrStatus(event.id, open)
  const role = status.data?.qr_role ?? null
  const canPrint = role === "admin"
  const [chosen, setChosen] = useState<QrType>("dynamic")
  const type: QrType = canPrint ? chosen : "dynamic"
  const onEventDay = status.data?.is_event_day ?? false
  const ready = Boolean(
    status.data && role && (type === "static" || onEventDay)
  )
  const token = useEventQrToken(event.id, type, (open || presenting) && ready)
  const image = useQrImage(token.data?.token)

  return (
    <>
      <Dialog
        open={open && !presenting}
        onOpenChange={(next) => !next && onOpenChange(false)}
      >
        <DialogContent className="max-h-[92dvh] gap-0 overflow-y-auto p-0 text-primary sm:max-w-md">
          <DialogHeader className="gap-0.5 border-b px-6 py-5">
            <DialogTitle className="text-2xl font-bold text-primary">
              Event QR Code
            </DialogTitle>
            <DialogDescription className="text-base text-foreground/80">
              People scan it in the Saint Laurence app to mark themselves
              present.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col items-center gap-4 px-6 py-5">
            {canPrint && (
              <Tabs
                value={type}
                onValueChange={(value) => setChosen(value as QrType)}
                className="w-full"
              >
                <TabsList className="grid w-full grid-cols-2 items-stretch gap-2 rounded-none border-0 p-0 group-data-horizontal/tabs:h-auto">
                  <TabsTrigger value="dynamic" className={QR_OPTION}>
                    <span className="flex items-center gap-2 font-semibold">
                      <Icon icon="mingcute:tv-2-line" className="size-5" />
                      Dynamic QR
                    </span>
                    <span className="text-sm text-foreground/80">
                      Changes every 30 seconds
                    </span>
                  </TabsTrigger>
                  <TabsTrigger value="static" className={QR_OPTION}>
                    <span className="flex items-center gap-2 font-semibold">
                      <Icon icon="mingcute:print-line" className="size-5" />
                      Static QR
                    </span>
                    <span className="text-sm text-foreground/80">
                      Print ahead of time
                    </span>
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            )}

            {status.isPending ? (
              <Skeleton className="aspect-square w-full max-w-72 rounded-2xl" />
            ) : status.isError ? (
              <Notice tone="danger">{qrErrorMessage(status.error)}</Notice>
            ) : !role ? (
              <Notice tone="danger">
                You can't show check-in codes for this event.
              </Notice>
            ) : !ready ? (
              <Notice tone="warning">
                {status.data.is_past
                  ? "This event has already taken place."
                  : `On-screen codes open on the day of the event, ${formatShortDate(event.date)}.`}
              </Notice>
            ) : token.isError ? (
              <Notice tone="danger">{qrErrorMessage(token.error)}</Notice>
            ) : (
              <>
                <div className="relative flex aspect-square w-full max-w-72 items-center justify-center rounded-2xl border border-brand-outline bg-white p-3">
                  {image ? (
                    <img
                      src={image}
                      alt={`Check-in code for ${event.name}`}
                      className="size-full"
                    />
                  ) : (
                    <Spinner className="size-6 text-primary" />
                  )}
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold">{event.name}</p>
                  <p className="text-base text-foreground/80">
                    {formatLongDate(event.date)}
                    {event.time && `, ${formatEventTime(event.time)}`}
                  </p>
                </div>
                {type === "dynamic" ? (
                  <>
                    <Countdown token={token.data} />
                    <Button
                      className="h-12 w-full text-base"
                      disabled={!image}
                      onClick={() => setPresenting(true)}
                    >
                      <Icon
                        icon="mingcute:fullscreen-line"
                        className="size-5"
                      />
                      Present full screen
                    </Button>
                  </>
                ) : (
                  <>
                    <p className="text-center text-base text-foreground/80">
                      Works on the day of the event only.
                    </p>
                    <div className="flex w-full gap-3">
                      <Button
                        variant="outline"
                        className="h-12 flex-1 text-base"
                        disabled={!image}
                        onClick={() =>
                          image &&
                          downloadImage(image, qrImageFileName(event.name))
                        }
                      >
                        <Icon
                          icon="mingcute:download-2-line"
                          className="size-5"
                        />
                        Download PNG
                      </Button>
                      <Button
                        className="h-12 flex-1 text-base"
                        disabled={!image}
                        onClick={() => image && printCode(image, event)}
                      >
                        <Icon icon="mingcute:print-line" className="size-5" />
                        Print
                      </Button>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {presenting && image && (
        <Presenter
          image={image}
          event={event}
          token={token.data}
          onExit={() => setPresenting(false)}
        />
      )}
    </>
  )
}

/** The token drawn as a PNG data URL. */
function useQrImage(token: string | undefined) {
  const [image, setImage] = useState<{ token: string; url: string } | null>(
    null
  )
  useEffect(() => {
    if (!token) return
    let active = true
    void QRCode.toDataURL(token, {
      errorCorrectionLevel: "M",
      margin: 2,
      width: 1024,
      color: { dark: "#2b1a12", light: "#ffffff" },
    }).then((url) => {
      if (active) setImage({ token, url })
    })
    return () => {
      active = false
    }
  }, [token])
  // Keep the last code on screen while the next one is drawn.
  return token ? (image?.url ?? null) : null
}

type TokenTiming = Parameters<typeof useSecondsLeft>[0]

function Countdown({ token }: { token: TokenTiming }) {
  const left = useSecondsLeft(token)
  if (!left) return null
  return (
    <p className="text-base text-foreground/80 tabular-nums" aria-live="off">
      New code in {left.seconds}s
    </p>
  )
}

/**
 * Full screen for a projector at the church door: the code large on the
 * parish brown, and a ring that empties as the code runs out.
 */
function Presenter({
  image,
  event,
  token,
  onExit,
}: {
  image: string
  event: EventDetail
  token: TokenTiming
  onExit: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const left = useSecondsLeft(token)
  const exitRef = useRef(onExit)
  useEffect(() => {
    exitRef.current = onExit
  })

  useEffect(() => {
    const node = ref.current
    node?.focus()
    void node?.requestFullscreen?.().catch(() => {})
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && exitRef.current()
    const onChange = () => !document.fullscreenElement && exitRef.current()
    window.addEventListener("keydown", onKey)
    document.addEventListener("fullscreenchange", onChange)
    return () => {
      window.removeEventListener("keydown", onKey)
      document.removeEventListener("fullscreenchange", onChange)
      if (document.fullscreenElement) void document.exitFullscreen()
    }
  }, [])

  const radius = 47
  const circumference = 2 * Math.PI * radius

  return createPortal(
    <div
      ref={ref}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={`Check-in code for ${event.name}`}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-[3vmin] bg-primary p-6 text-primary-foreground outline-none"
    >
      <Button
        className="absolute top-4 right-4 h-12 border-white/40 bg-transparent text-base text-primary-foreground hover:bg-white/10 hover:text-primary-foreground"
        variant="outline"
        onClick={onExit}
      >
        <Icon icon="mingcute:close-line" className="size-5" />
        Close
      </Button>

      <h2 className="max-w-[90vw] text-center text-[clamp(1.75rem,5vmin,4rem)] leading-tight font-bold text-balance">
        {event.name}
      </h2>

      <div className="relative size-[min(70vmin,40rem)]">
        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 size-full -rotate-90"
          aria-hidden
        >
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeOpacity={0.2}
            strokeWidth={1.5}
          />
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - (left?.fraction ?? 1))}
            className="motion-safe:transition-[stroke-dashoffset] motion-safe:duration-300 motion-safe:ease-linear"
          />
        </svg>
        <div className="absolute inset-[13%] overflow-hidden rounded-[6%] bg-white p-[3%]">
          <img src={image} alt="" className="size-full" />
        </div>
      </div>

      <p className="text-center text-[clamp(1rem,2.6vmin,1.75rem)] font-medium opacity-90">
        Scan with the Saint Laurence app to check in
      </p>
      {left && (
        <p
          className={cn(
            "text-[clamp(0.875rem,2vmin,1.25rem)] tabular-nums opacity-70"
          )}
        >
          New code in {left.seconds}s
        </p>
      )}
    </div>,
    document.body
  )
}

/**
 * Dynamic | Static as two option cards: white with an outline, the chosen
 * one outlined in brown on the brand tint (the base tab fills it brown).
 */
const QR_OPTION =
  "h-auto flex-col items-start justify-start gap-0.5 rounded-2xl border-2 border-brand-outline bg-white px-4 py-3 text-left text-base whitespace-normal text-primary hover:bg-brand-surface data-active:border-primary data-active:bg-brand-tint data-active:text-primary group-data-[variant=default]/tabs-list:data-active:shadow-none"

function Notice({
  tone,
  children,
}: {
  tone: "warning" | "danger"
  children: string
}) {
  return (
    <div
      role="status"
      className={cn(
        "flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-base font-medium",
        tone === "danger"
          ? "border-destructive/25 bg-destructive/5 text-destructive"
          : "border-brand-outline bg-muted/60 text-foreground/90"
      )}
    >
      <Icon
        icon={
          tone === "danger" ? "mingcute:warning-line" : "mingcute:history-line"
        }
        className="mt-0.5 size-5 shrink-0"
        aria-hidden
      />
      <p>{children}</p>
    </div>
  )
}

function downloadImage(dataUrl: string, filename: string) {
  const link = document.createElement("a")
  link.href = dataUrl
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
}

/** Opens the browser's print dialog with just the code and the event. */
function printCode(dataUrl: string, event: EventDetail) {
  const win = window.open("", "_blank", "width=720,height=900")
  if (!win) return
  const doc = win.document
  doc.title = qrImageFileName(event.name).replace(/\.png$/, "")
  const style = doc.createElement("style")
  style.textContent =
    "body{font-family:Montserrat,system-ui,sans-serif;text-align:center;padding:48px;color:#2b1a12}img{width:70%;max-width:480px}h1{font-size:28px;margin:0 0 4px}p{margin:0 0 24px}"
  doc.head.append(style)
  const title = doc.createElement("h1")
  title.textContent = event.name
  const date = doc.createElement("p")
  date.textContent = `${formatLongDate(event.date)}${event.time ? `, ${formatEventTime(event.time)}` : ""}`
  const img = doc.createElement("img")
  img.src = dataUrl
  img.alt = ""
  const hint = doc.createElement("p")
  hint.textContent = "Scan with the Saint Laurence app to check in."
  doc.body.append(title, date, img, hint)
  img.onload = () => {
    win.focus()
    win.print()
  }
}
