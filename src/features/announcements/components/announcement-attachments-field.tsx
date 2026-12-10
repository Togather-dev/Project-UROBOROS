import { useEffect, useId, useRef, type ReactNode } from "react"
import { Icon } from "@iconify/react"

import { ImagePreview } from "@/components/common/ImagePreview"
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from "@/components/ui/attachment"
import { getAnnouncementFileUrl } from "@/features/announcements/services/announcements.service"
import type { AnnouncementFile } from "@/features/announcements/types/announcement.types"
import {
  ACCEPT_BY_TYPE,
  LIMIT_BY_TYPE,
  type AttachmentType,
} from "@/features/announcements/utils/attachments"
import { formatFileSize } from "@/lib/format"

type FileAttachmentType = Exclude<AttachmentType, "none">

interface AnnouncementAttachmentsFieldProps {
  type: FileAttachmentType
  newFiles: File[]
  onNewFilesChange: (files: File[]) => void
  /** The post's existing files of this type that are still attached. */
  keptFiles: AnnouncementFile[]
  onRemoveKeptFile: (id: string) => void
  disabled?: boolean
  invalid?: boolean
}

function fileKey(file: File, index: number) {
  return `${file.name}-${file.lastModified}-${file.size}-${index}`
}

function keptFileUrl(file: AnnouncementFile) {
  return getAnnouncementFileUrl(file.url ?? "")
}

/**
 * The file area of the announcement dialog, per attachment type: an image
 * strip with an add tile, a single video, or a list of documents. Built from
 * the shadcn Attachment parts.
 */
export function AnnouncementAttachmentsField({
  type,
  newFiles,
  onNewFilesChange,
  keptFiles,
  onRemoveKeptFile,
  disabled = false,
  invalid = false,
}: AnnouncementAttachmentsFieldProps) {
  const inputId = useId()
  const limit = LIMIT_BY_TYPE[type]
  const total = keptFiles.length + newFiles.length
  const canAddMore = !disabled && total < limit

  const removeNewFile = (index: number) =>
    onNewFilesChange(newFiles.filter((_, i) => i !== index))

  return (
    <div className="flex flex-col gap-2">
      <input
        id={inputId}
        type="file"
        className="sr-only"
        accept={ACCEPT_BY_TYPE[type]}
        multiple={limit > 1}
        disabled={disabled}
        aria-invalid={invalid}
        onChange={(event) => {
          const picked = Array.from(event.target.files ?? [])
          // Over-limit picks are kept so validation can explain the problem.
          onNewFilesChange([...newFiles, ...picked])
          event.target.value = ""
        }}
      />

      {type === "images" && (
        <AttachmentGroup>
          {keptFiles.map((file) => (
            <ImageTile
              key={file.id}
              name={file.name ?? "Attached image"}
              disabled={disabled}
              onRemove={() => onRemoveKeptFile(file.id)}
            >
              <img
                src={keptFileUrl(file)}
                alt={file.name ?? "Attached image"}
                className="size-full object-cover"
              />
            </ImageTile>
          ))}
          {newFiles.map((file, index) => (
            <ImageTile
              key={fileKey(file, index)}
              name={file.name}
              disabled={disabled}
              onRemove={() => removeNewFile(index)}
            >
              <ImagePreview
                file={file}
                alt={`Preview of ${file.name}`}
                className="size-full object-cover"
              />
            </ImageTile>
          ))}
          {canAddMore && (
            <Attachment
              state="idle"
              orientation="vertical"
              className="size-25 border-solid border-brand-outline bg-brand-tint p-0! hover:bg-brand-tint/70"
            >
              <AttachmentMedia className="size-full bg-transparent text-primary">
                <Icon icon="mingcute:add-line" className="size-9" />
              </AttachmentMedia>
              <AttachmentTrigger
                render={<label htmlFor={inputId} />}
                aria-label="Add images"
                className="cursor-pointer"
              />
            </Attachment>
          )}
        </AttachmentGroup>
      )}

      {type !== "images" && (
        <div className="flex flex-col gap-2">
          {keptFiles.map((file) => (
            <FileRow
              key={file.id}
              type={type}
              name={file.name ?? "Attached file"}
              description="Already attached"
              previewSrc={type === "video" ? keptFileUrl(file) : undefined}
              disabled={disabled}
              onRemove={() => onRemoveKeptFile(file.id)}
            />
          ))}
          {newFiles.map((file, index) => (
            <FileRow
              key={fileKey(file, index)}
              type={type}
              name={file.name}
              description={formatFileSize(file.size)}
              previewFile={type === "video" ? file : undefined}
              disabled={disabled}
              onRemove={() => removeNewFile(index)}
            />
          ))}

          {canAddMore &&
            (total === 0 ? (
              <UploadTile type={type} inputId={inputId} />
            ) : (
              <Attachment
                state="idle"
                className="w-full border-brand-outline bg-brand-tint/60"
              >
                <AttachmentMedia className="bg-transparent text-primary">
                  <Icon icon="mingcute:add-line" />
                </AttachmentMedia>
                <AttachmentContent>
                  <AttachmentTitle>Add another file</AttachmentTitle>
                </AttachmentContent>
                <AttachmentTrigger
                  render={<label htmlFor={inputId} />}
                  aria-label="Add another file"
                  className="cursor-pointer"
                />
              </Attachment>
            ))}
        </div>
      )}

      {type !== "video" && total > 0 && (
        <p className="text-xs text-muted-foreground">
          {total} of {limit} attached
        </p>
      )}
    </div>
  )
}

/** 100×100 image thumbnail with a remove button in the corner. */
function ImageTile({
  name,
  disabled,
  onRemove,
  children,
}: {
  name: string
  disabled: boolean
  onRemove: () => void
  children: ReactNode
}) {
  return (
    <Attachment
      orientation="vertical"
      className="size-25 overflow-hidden border-brand-outline p-0!"
    >
      <AttachmentMedia variant="image" className="size-full rounded-none">
        {children}
      </AttachmentMedia>
      <AttachmentActions className="top-1! right-1!">
        <AttachmentAction
          type="button"
          disabled={disabled}
          aria-label={`Remove ${name}`}
          onClick={onRemove}
          className="rounded-full bg-white/90 text-primary hover:bg-white"
        >
          <Icon icon="mingcute:close-circle-fill" className="size-5" />
        </AttachmentAction>
      </AttachmentActions>
    </Attachment>
  )
}

/** Big "Upload Video" / "Upload File" target shown before anything is picked. */
function UploadTile({
  type,
  inputId,
}: {
  type: Exclude<FileAttachmentType, "images">
  inputId: string
}) {
  const isVideo = type === "video"

  return (
    <label
      htmlFor={inputId}
      className="flex h-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl text-brand-muted transition-colors hover:bg-brand-tint/50"
    >
      <Icon
        icon={isVideo ? "mingcute:video-fill" : "mingcute:attachment-2-fill"}
        className="size-11"
      />
      <span className="text-xs font-semibold">
        {isVideo ? "Upload Video" : "Upload File"}
      </span>
      <span className="text-[11px]">
        {isVideo ? "MP4 or MOV, up to 50 MB" : "PDF, Word, PowerPoint or Excel"}
      </span>
    </label>
  )
}

/** One video or document, with an inline preview for videos. */
function FileRow({
  type,
  name,
  description,
  previewSrc,
  previewFile,
  disabled,
  onRemove,
}: {
  type: Exclude<FileAttachmentType, "images">
  name: string
  description: string
  previewSrc?: string
  previewFile?: File
  disabled: boolean
  onRemove: () => void
}) {
  const isVideo = type === "video"
  const hasPreview = Boolean(previewSrc || previewFile)

  return (
    <Attachment className="w-full border-brand-outline bg-white">
      <AttachmentMedia
        variant={hasPreview ? "image" : "icon"}
        className={hasPreview ? "w-24 bg-black" : "bg-brand-tint text-primary"}
      >
        {hasPreview ? (
          <VideoPreview src={previewSrc} file={previewFile} />
        ) : (
          <Icon icon={isVideo ? "mingcute:video-fill" : "mingcute:file-fill"} />
        )}
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle className="text-primary">{name}</AttachmentTitle>
        <AttachmentDescription>{description}</AttachmentDescription>
      </AttachmentContent>
      <AttachmentActions>
        <AttachmentAction
          type="button"
          disabled={disabled}
          aria-label={`Remove ${name}`}
          onClick={onRemove}
          className="text-primary"
        >
          <Icon icon="mingcute:close-circle-fill" className="size-5" />
        </AttachmentAction>
      </AttachmentActions>
    </Attachment>
  )
}

/** Muted first-frame preview of a stored or freshly picked video. */
function VideoPreview({ src, file }: { src?: string; file?: File }) {
  const videoRef = useRef<HTMLVideoElement>(null)

  // Same approach as ImagePreview: the object URL lives only while mounted.
  useEffect(() => {
    const video = videoRef.current
    if (!video || !file) return

    const url = URL.createObjectURL(file)
    video.src = url
    return () => {
      video.removeAttribute("src")
      URL.revokeObjectURL(url)
    }
  }, [file])

  return (
    <video
      ref={videoRef}
      src={src}
      muted
      preload="metadata"
      className="size-full object-cover"
    />
  )
}
