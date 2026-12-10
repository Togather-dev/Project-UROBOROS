import { useEffect, useState } from "react"
import { Icon } from "@iconify/react"

import { Button } from "@/components/ui/button"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

export interface LightboxImage {
  id: string
  src: string
  alt: string
}

interface ImageLightboxProps {
  images: LightboxImage[]
  startIndex: number
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * Full-screen image viewer: images float over a dimmed, blurred page with
 * arrows, swipe and a thumbnail strip.
 */
export function ImageLightbox({
  images,
  startIndex,
  open,
  onOpenChange,
}: ImageLightboxProps) {
  const [api, setApi] = useState<CarouselApi>()
  const [current, setCurrent] = useState(startIndex)
  const [wasOpen, setWasOpen] = useState(open)
  const isGallery = images.length > 1

  // Reset the counter to the clicked image each time the viewer opens.
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setCurrent(startIndex)
  }

  useEffect(() => {
    if (!api) return
    const onSelect = () => setCurrent(api.selectedScrollSnap())
    api.on("select", onSelect)
    api.on("reInit", onSelect)
    return () => {
      api.off("select", onSelect)
      api.off("reInit", onSelect)
    }
  }, [api])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="top-0 left-0 flex h-dvh w-screen max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none bg-black/30 p-0 ring-0 backdrop-blur-md sm:max-w-none"
      >
        <DialogTitle className="sr-only">Images</DialogTitle>

        <Carousel
          opts={{ startIndex }}
          setApi={setApi}
          className="flex min-h-0 flex-1 flex-col"
        >
          {/* Top bar */}
          <div className="flex items-center justify-end p-3 sm:p-4">
            <DialogClose
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Close"
                  className="rounded-full bg-white/15 text-white hover:bg-white/25 hover:text-white"
                />
              }
            >
              <Icon icon="mingcute:close-line" className="size-5" />
            </DialogClose>
          </div>

          {/* Slides */}
          <div className="relative min-h-0 flex-1">
            <CarouselContent>
              {images.map((image) => (
                <CarouselItem
                  key={image.id}
                  onClick={(event) => {
                    if (event.target === event.currentTarget)
                      onOpenChange(false)
                  }}
                  className={cn(
                    "flex items-center justify-center px-4 sm:px-16",
                    isGallery
                      ? "h-[calc(100dvh-9.5rem)]"
                      : "h-[calc(100dvh-5.5rem)]"
                  )}
                >
                  <img
                    src={image.src}
                    alt={image.alt}
                    draggable={false}
                    className="max-h-full max-w-full rounded-xl object-contain shadow-2xl select-none"
                  />
                </CarouselItem>
              ))}
            </CarouselContent>

            {isGallery && (
              <>
                <CarouselPrevious className="left-2 size-9 border-0 bg-white/90 text-primary shadow-lg hover:bg-white disabled:opacity-0 sm:left-4 sm:size-10" />
                <CarouselNext className="right-2 size-9 border-0 bg-white/90 text-primary shadow-lg hover:bg-white disabled:opacity-0 sm:right-4 sm:size-10" />
              </>
            )}
          </div>

          {/* Thumbnails */}
          {isGallery && (
            <div className="flex shrink-0 justify-center gap-2 overflow-x-auto px-4 pt-3 pb-4">
              {images.map((image, index) => (
                <button
                  key={image.id}
                  type="button"
                  onClick={() => api?.scrollTo(index)}
                  aria-label={`Show image ${index + 1}`}
                  aria-current={index === current}
                  className={cn(
                    "size-12 shrink-0 overflow-hidden rounded-lg transition-opacity outline-none focus-visible:ring-2 focus-visible:ring-white",
                    index === current
                      ? "opacity-100 ring-2 ring-white"
                      : "opacity-50 hover:opacity-90"
                  )}
                >
                  <img
                    src={image.src}
                    alt=""
                    draggable={false}
                    className="size-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </Carousel>
      </DialogContent>
    </Dialog>
  )
}
