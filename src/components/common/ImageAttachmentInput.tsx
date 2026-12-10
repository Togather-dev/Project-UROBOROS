import { useState, type FocusEventHandler, type Ref } from "react"
import { Icon } from "@iconify/react"

import { ImagePreview } from "@/components/common/ImagePreview"
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTrigger,
} from "@/components/ui/attachment"
import { Input } from "@/components/ui/input"

interface ImageAttachmentInputProps {
  id: string
  files: File[]
  maxAttachments: number
  onFilesChange: (files: File[]) => void
  name?: string
  accept?: string
  disabled?: boolean
  inputRef?: Ref<HTMLInputElement>
  onBlur?: FocusEventHandler<HTMLInputElement>
}

export function ImageAttachmentInput({
  id,
  files,
  maxAttachments,
  onFilesChange,
  name,
  accept = "image/*",
  disabled = false,
  inputRef,
  onBlur,
}: ImageAttachmentInputProps) {
  const [limitError, setLimitError] = useState<string>()
  const attachmentLimit = Math.max(0, Math.floor(maxAttachments))

  const removeAttachment = (index: number) => {
    setLimitError(undefined)
    onFilesChange(
      files.filter((_attachment, attachmentIndex) => attachmentIndex !== index)
    )
  }

  return (
    <>
      <Input
        id={id}
        ref={inputRef}
        name={name}
        type="file"
        className="sr-only"
        accept={accept}
        multiple
        disabled={disabled}
        onBlur={onBlur}
        onChange={(event) => {
          const selectedFiles = Array.from(event.target.files ?? [])
          const nextFiles = [...files, ...selectedFiles]

          onFilesChange(nextFiles.slice(0, attachmentLimit))
          setLimitError(
            nextFiles.length > attachmentLimit
              ? `You can attach up to ${attachmentLimit} images.`
              : undefined
          )

          event.target.value = ""
        }}
      />

      <AttachmentGroup>
        {files.map((file, index) => (
          <Attachment
            key={`${file.name}-${file.lastModified}-${file.size}-${index}`}
            orientation="vertical"
          >
            <AttachmentMedia variant="image">
              <ImagePreview
                file={file}
                alt={`Preview of ${file.name}`}
                className="size-full object-cover"
              />
            </AttachmentMedia>
            <AttachmentActions>
              <AttachmentAction
                type="button"
                disabled={disabled}
                aria-label={`Remove ${file.name}`}
                onClick={() => removeAttachment(index)}
              >
                <Icon icon="mingcute:close-line" />
              </AttachmentAction>
            </AttachmentActions>
          </Attachment>
        ))}

        {!disabled && files.length < attachmentLimit && (
          <Attachment
            state="idle"
            orientation="vertical"
            className="cursor-pointer bg-input/60"
          >
            <AttachmentMedia className="text-primary">
              <Icon icon="mingcute:add-line" />
            </AttachmentMedia>
            <AttachmentTrigger
              render={<label htmlFor={id} />}
              aria-label="Attach images"
            />
          </Attachment>
        )}
      </AttachmentGroup>

      {limitError && (
        <p role="alert" className="text-xs text-destructive">
          {limitError}
        </p>
      )}
    </>
  )
}
