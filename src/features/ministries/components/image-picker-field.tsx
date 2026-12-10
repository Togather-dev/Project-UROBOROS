import { useId, useState } from "react"
import { Icon } from "@iconify/react"

import { ImagePreview } from "@/components/common/ImagePreview"
import { FieldDescription, FieldError } from "@/components/ui/field"
import { MinistryImage } from "@/features/ministries/components/ministry-image"
import type { ImageSelection } from "@/features/ministries/types/ministry.types"
import {
  ACCEPTED_IMAGE_TYPES,
  DEFAULT_MINISTRY_IMAGES,
  imageFileError,
} from "@/features/ministries/utils/ministry.utils"
import { cn } from "@/lib/utils"

interface ImagePickerFieldProps {
  value: ImageSelection
  onChange: (value: ImageSelection) => void
  /** The image saved on the record being edited, offered alongside the defaults. */
  savedPath?: string | null
  disabled?: boolean
  label: string
}

const TILE_CLASS =
  "relative size-16 shrink-0 overflow-hidden rounded-xl border-2 border-transparent outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 aria-pressed:border-primary aria-pressed:ring-2 aria-pressed:ring-primary/20"

/** Corner tick on the chosen tile, so the choice doesn't rest on a border. */
function SelectedBadge() {
  return (
    <span className="absolute top-1 right-1 flex size-5 items-center justify-center rounded-full bg-white shadow-sm">
      <Icon icon="mingcute:check-circle-fill" className="size-5 text-primary" />
    </span>
  )
}

/**
 * Picks a ministry/group image: the saved one, one of the stock defaults, or an
 * uploaded JPG/PNG/WebP up to 5 MB.
 */
export function ImagePickerField({
  value,
  onChange,
  savedPath,
  disabled,
  label,
}: ImagePickerFieldProps) {
  const inputId = useId()
  const [error, setError] = useState<string>()

  const isDefault = (path: string) =>
    value.kind === "path" && value.path === path
  const savedIsCustom =
    Boolean(savedPath) &&
    !DEFAULT_MINISTRY_IMAGES.some((image) => image.path === savedPath)

  return (
    <div className="flex flex-col gap-2">
      <div
        role="group"
        aria-label={label}
        className="flex flex-wrap items-center gap-2"
      >
        {savedIsCustom && savedPath && (
          <button
            type="button"
            aria-label="Current image"
            aria-pressed={isDefault(savedPath)}
            disabled={disabled}
            onClick={() => onChange({ kind: "path", path: savedPath })}
            className={TILE_CLASS}
          >
            <MinistryImage
              path={savedPath}
              className="size-full rounded-none"
            />
            {isDefault(savedPath) && <SelectedBadge />}
          </button>
        )}

        {DEFAULT_MINISTRY_IMAGES.map((image, index) => (
          <button
            key={image.path}
            type="button"
            aria-label={`Default image ${index + 1}`}
            aria-pressed={isDefault(image.path)}
            disabled={disabled}
            onClick={() => onChange({ kind: "path", path: image.path })}
            className={TILE_CLASS}
          >
            <img src={image.url} alt="" className="size-full object-cover" />
            {isDefault(image.path) && <SelectedBadge />}
          </button>
        ))}

        {value.kind === "upload" && (
          <div aria-pressed className={TILE_CLASS}>
            <ImagePreview
              file={value.file}
              alt="Uploaded image preview"
              className="size-full object-cover"
            />
            <SelectedBadge />
          </div>
        )}

        <input
          id={inputId}
          type="file"
          accept={ACCEPTED_IMAGE_TYPES.join(",")}
          className="sr-only"
          disabled={disabled}
          onChange={(event) => {
            const file = event.target.files?.[0]
            event.target.value = ""
            if (!file) return
            const problem = imageFileError(file)
            setError(problem ?? undefined)
            if (!problem) onChange({ kind: "upload", file })
          }}
        />
        <label
          htmlFor={inputId}
          className={cn(
            TILE_CLASS,
            "flex cursor-pointer flex-col items-center justify-center gap-0.5 border-dashed border-brand-outline bg-brand-surface text-[11px] font-medium text-primary hover:bg-brand-tint",
            disabled && "pointer-events-none opacity-50"
          )}
        >
          <Icon icon="mingcute:upload-2-line" className="size-5" />
          Upload
        </label>
      </div>
      {error ? (
        <FieldError className="text-xs">{error}</FieldError>
      ) : (
        <FieldDescription className="text-xs">
          Pick an image or upload your own (JPG, PNG or WebP, up to 5 MB).
        </FieldDescription>
      )}
    </div>
  )
}
