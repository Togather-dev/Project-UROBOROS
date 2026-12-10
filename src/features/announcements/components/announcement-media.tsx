import { useState } from "react"
import { Icon } from "@iconify/react"

import {
  Item,
  ItemActions,
  ItemContent,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { ImageLightbox } from "@/features/announcements/components/image-lightbox"
import { getAnnouncementFileUrl } from "@/features/announcements/services/announcements.service"
import type { AnnouncementFile } from "@/features/announcements/types/announcement.types"
import { attachmentTypeOf } from "@/features/announcements/utils/attachments"
import { cn } from "@/lib/utils"

const GRID_LIMIT = 3

function fileUrl(file: AnnouncementFile) {
  return getAnnouncementFileUrl(file.url ?? "")
}

export function AnnouncementMedia({ files }: { files: AnnouncementFile[] }) {
  if (files.length === 0) return null

  const images = files.filter(
    (file) => attachmentTypeOf(file.type) === "images"
  )
  const videos = files.filter((file) => attachmentTypeOf(file.type) === "video")
  const documents = files.filter(
    (file) => attachmentTypeOf(file.type) === "documents"
  )

  return (
    <div className="flex flex-col gap-3">
      {images.length > 0 && <ImageGrid images={images} />}
      {videos.map((video) => (
        <video
          key={video.id}
          src={fileUrl(video)}
          controls
          preload="metadata"
          className="max-h-[32rem] w-full bg-black sm:rounded-xl"
        />
      ))}
      {documents.length > 0 && (
        <ItemGroup className="gap-2 px-4 sm:px-0">
          {documents.map((doc) => (
            <Item key={doc.id} variant="outline" size="sm">
              <ItemMedia variant="icon">
                <Icon icon="mingcute:file-line" />
              </ItemMedia>
              <ItemContent>
                <ItemTitle className="line-clamp-1 break-all">
                  {doc.name}
                </ItemTitle>
              </ItemContent>
              <ItemActions>
                <a
                  href={fileUrl(doc)}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={doc.name ?? undefined}
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  <Icon icon="mingcute:download-2-line" className="size-4" />
                  Download
                </a>
              </ItemActions>
            </Item>
          ))}
        </ItemGroup>
      )}
    </div>
  )
}

function ImageGrid({ images }: { images: AnnouncementFile[] }) {
  const [viewerOpen, setViewerOpen] = useState(false)
  const [viewerIndex, setViewerIndex] = useState(0)
  const openViewer = (index: number) => {
    setViewerIndex(index)
    setViewerOpen(true)
  }
  const visible = images.slice(0, GRID_LIMIT)
  const hiddenCount = images.length - visible.length

  return (
    <>
      <div
        className={cn(
          "grid gap-1 overflow-hidden sm:rounded-xl",
          visible.length === 1 && "grid-cols-1",
          visible.length === 2 && "grid-cols-2",
          visible.length >= 3 && "grid-cols-2 grid-rows-2"
        )}
      >
        {visible.map((image, index) => (
          <button
            key={image.id}
            type="button"
            onClick={() => openViewer(index)}
            className={cn(
              "relative overflow-hidden bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              visible.length === 1 ? "max-h-[32rem]" : "aspect-square",
              visible.length >= 3 && index === 0 && "row-span-2 aspect-auto"
            )}
            aria-label={`Open image ${index + 1} of ${images.length}`}
          >
            <img
              src={fileUrl(image)}
              alt={image.name ?? ""}
              loading="lazy"
              className="size-full object-cover"
            />
            {index === GRID_LIMIT - 1 && hiddenCount > 0 && (
              <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-2xl font-semibold text-white">
                +{hiddenCount}
              </span>
            )}
          </button>
        ))}
      </div>

      <ImageLightbox
        images={images.map((image) => ({
          id: image.id,
          src: fileUrl(image),
          alt: image.name ?? "",
        }))}
        startIndex={viewerIndex}
        open={viewerOpen}
        onOpenChange={setViewerOpen}
      />
    </>
  )
}
