import { useRef } from "react"
import { Icon } from "@iconify/react"

import { Button } from "@/components/ui/button"
import {
  ATTACHMENT_HINT,
  ATTACHMENT_LIMITS,
  DOCUMENT_ACCEPT,
  IMAGE_ACCEPT,
  VIDEO_ACCEPT,
} from "@/features/feedbacks/schemas/submission.schema"
import type { SubmissionMedia } from "@/features/feedbacks/types/submission.types"
import { attachmentProblem } from "@/features/feedbacks/utils/attachments"
import { formatFileSize } from "@/lib/format"

const KINDS: {
  kind: SubmissionMedia["kind"]
  label: string
  icon: string
  accept: string
  multiple: boolean
}[] = [
  {
    kind: "image",
    label: "Photos",
    icon: "mingcute:pic-line",
    accept: IMAGE_ACCEPT,
    multiple: true,
  },
  {
    kind: "video",
    label: "Video",
    icon: "mingcute:video-line",
    accept: VIDEO_ACCEPT,
    multiple: false,
  },
  {
    kind: "document",
    label: "Files",
    icon: "mingcute:file-line",
    accept: DOCUMENT_ACCEPT,
    multiple: true,
  },
]

const FILE_ICONS: Record<SubmissionMedia["kind"], string> = {
  image: "mingcute:pic-line",
  video: "mingcute:video-line",
  document: "mingcute:file-line",
}

interface AttachmentPickerProps {
  value: SubmissionMedia
  onChange: (value: SubmissionMedia) => void
  disabled?: boolean
}

/**
 * Photos, one video, or documents: one kind at a time, as in v2. Each file
 * shows as a removable row, and a file over the limits is flagged straight away.
 */
export function AttachmentPicker({
  value,
  onChange,
  disabled,
}: AttachmentPickerProps) {
  const inputs = useRef<
    Partial<Record<SubmissionMedia["kind"], HTMLInputElement>>
  >({})
  const hasFiles = value.files.length > 0
  const problem = attachmentProblem(value)
  const max = value.kind === "video" ? 1 : ATTACHMENT_LIMITS.maxCount
  const full = hasFiles && value.files.length >= max

  const add = (kind: SubmissionMedia["kind"], picked: FileList | null) => {
    if (!picked?.length) return
    const next = kind === value.kind ? [...value.files] : []
    onChange({
      kind,
      files: kind === "video" ? [picked[0]] : [...next, ...Array.from(picked)],
    })
  }

  const remove = (index: number) =>
    onChange({
      kind: value.kind,
      files: value.files.filter((_, i) => i !== index),
    })

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {KINDS.map((option) => {
          // Another kind is already attached, or this one is full.
          const locked =
            (hasFiles && option.kind !== value.kind) ||
            (option.kind === value.kind && full)

          return (
            <div key={option.kind}>
              <input
                ref={(element) => {
                  if (element) inputs.current[option.kind] = element
                }}
                type="file"
                className="sr-only"
                tabIndex={-1}
                accept={option.accept}
                multiple={option.multiple}
                onChange={(event) => {
                  add(option.kind, event.target.files)
                  event.target.value = ""
                }}
              />
              <Button
                type="button"
                variant="outline"
                disabled={disabled || locked}
                onClick={() => inputs.current[option.kind]?.click()}
              >
                <Icon icon={option.icon} />
                {option.label}
              </Button>
            </div>
          )
        })}
      </div>

      <p className="text-xs text-muted-foreground">{ATTACHMENT_HINT}</p>

      {hasFiles && (
        <ul className="flex flex-col gap-2">
          {value.files.map((file, index) => (
            <li
              key={`${file.name}-${index}`}
              className="flex min-h-12 items-center gap-3 rounded-xl border border-brand-outline bg-white px-3 py-2"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-tint text-primary">
                <Icon icon={FILE_ICONS[value.kind]} className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-primary">
                  {file.name}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {formatFileSize(file.size)}
                </span>
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                aria-label={`Remove ${file.name}`}
                disabled={disabled}
                onClick={() => remove(index)}
                className="text-muted-foreground hover:text-destructive"
              >
                <Icon icon="mingcute:close-line" className="size-5" />
              </Button>
            </li>
          ))}
        </ul>
      )}

      {problem && (
        <p role="alert" className="text-sm text-destructive">
          {problem}
        </p>
      )}
    </div>
  )
}
