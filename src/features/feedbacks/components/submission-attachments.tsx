import { useState } from "react"
import { Icon } from "@iconify/react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  ImageLightbox,
  type LightboxImage,
} from "@/features/announcements/components/image-lightbox"
import {
  useSubmissionFileUrls,
  type LinkedFile,
} from "@/features/feedbacks/hooks/use-submission-file-urls"
import type { SubmissionFile } from "@/features/feedbacks/types/submission.types"
import { fileKind } from "@/features/feedbacks/utils/attachments"
import { getFileExtension } from "@/lib/format"

type Loaded = LinkedFile & { link: string }

interface SubmissionAttachmentsProps {
  submissionId: string
  files: SubmissionFile[]
}

/**
 * Everything attached to a submission: photos in a grid that opens the
 * lightbox, a video with the browser's player, and documents as rows that open
 * in a new tab. Private files are shown through short-lived signed links.
 */
export function SubmissionAttachments({
  submissionId,
  files,
}: SubmissionAttachmentsProps) {
  const {
    files: linked,
    isLoading,
    isError,
    refetch,
  } = useSubmissionFileUrls(submissionId, files)
  const [viewerIndex, setViewerIndex] = useState<number | null>(null)

  if (files.length === 0) return null

  const loaded = linked.filter((file): file is Loaded => file.link != null)
  const kindOf = (file: Loaded) =>
    fileKind({ name: file.name, mimeType: file.mimeType, url: file.url })
  const images = loaded.filter((file) => kindOf(file) === "image")
  const videos = loaded.filter((file) => kindOf(file) === "video")
  const documents = loaded.filter((file) => kindOf(file) === "document")
  const missing = !isLoading && linked.length > loaded.length

  const lightboxImages: LightboxImage[] = images.map((file) => ({
    id: file.id,
    src: file.link,
    alt: file.name,
  }))

  return (
    <section className="flex flex-col gap-3" aria-labelledby="attachments">
      <h3
        id="attachments"
        className="text-sm font-semibold tracking-wide text-primary/70 uppercase"
      >
        Attachments ({files.length})
      </h3>

      {isLoading ? (
        <div className="flex gap-2">
          {files.map((file) => (
            <Skeleton key={file.id} className="size-24 rounded-xl" />
          ))}
        </div>
      ) : (
        <>
          {images.length > 0 && (
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {images.map((file, index) => (
                <li key={file.id}>
                  <button
                    type="button"
                    onClick={() => setViewerIndex(index)}
                    aria-label={`View ${file.name}`}
                    className="block aspect-square w-full overflow-hidden rounded-xl border border-brand-outline bg-brand-surface outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <img
                      src={file.link}
                      alt=""
                      loading="lazy"
                      className="size-full object-cover transition-transform hover:scale-105"
                    />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {videos.map((file) => (
            <video
              key={file.id}
              src={file.link}
              controls
              preload="metadata"
              className="max-h-96 w-full rounded-xl border border-brand-outline bg-black"
            >
              <track kind="captions" />
            </video>
          ))}

          {documents.length > 0 && (
            <ul className="flex flex-col gap-2">
              {documents.map((file) => (
                <li key={file.id}>
                  <a
                    href={file.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-12 items-center gap-3 rounded-xl border border-brand-outline bg-white px-3 py-2 text-primary transition-colors outline-none hover:bg-brand-surface focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-tint">
                      <Icon icon="mingcute:file-line" className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1 truncate font-medium">
                      {file.name}
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground uppercase">
                      {getFileExtension(file.name) ?? "file"}
                    </span>
                    <Icon
                      icon="mingcute:external-link-line"
                      className="size-4 shrink-0 text-muted-foreground"
                    />
                  </a>
                </li>
              ))}
            </ul>
          )}

          {(isError || missing) && (
            <div className="flex flex-wrap items-center gap-3 rounded-xl bg-brand-surface px-3 py-2 text-sm text-primary">
              <Icon icon="mingcute:warning-line" className="size-4" />
              <span className="flex-1">
                Some attachments couldn't be loaded.
              </span>
              <Button variant="outline" onClick={() => refetch()}>
                Try again
              </Button>
            </div>
          )}
        </>
      )}

      <ImageLightbox
        images={lightboxImages}
        startIndex={viewerIndex ?? 0}
        open={viewerIndex !== null}
        onOpenChange={(open) => {
          if (!open) setViewerIndex(null)
        }}
      />
    </section>
  )
}
