import { useId, useState, type ReactNode } from "react"
import { Icon } from "@iconify/react"

import { ImagePreview } from "@/components/common/ImagePreview"
import { FieldDescription, FieldError } from "@/components/ui/field"
import { DEFAULT_EVENT_IMAGES } from "@/features/events/utils/event.utils"
import type { ImageSelection } from "@/features/ministries/types/ministry.types"
import {
  ACCEPTED_IMAGE_TYPES,
  imageFileError,
} from "@/features/ministries/utils/ministry.utils"
import { resolveStorageUrl } from "@/lib/storage"
import { cn } from "@/lib/utils"

const TIME_OF_DAY = ["Morning", "Afternoon", "Evening"]

const TILE_CLASS =
  "relative aspect-[16/9] w-24 shrink-0 overflow-hidden rounded-lg border-2 border-transparent outline-none transition focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 aria-pressed:border-primary sm:w-28"

interface EventBannerFieldProps {
  value: ImageSelection
  onChange: (value: ImageSelection) => void
  /** The banner stored on the event being edited, offered beside the stock ones. */
  savedPath?: string | null
  disabled?: boolean
}

/**
 * The chosen banner: an uploaded file, a stored image, or (with no banner)
 * the fallback. Uploads go through ImagePreview, which owns the object URL.
 */
export function BannerImage({
  value,
  fallback,
  className,
}: {
  value: ImageSelection
  fallback?: ReactNode
  className?: string
}) {
  if (value.kind === "upload") {
    return <ImagePreview file={value.file} className={className} />
  }
  const url = resolveStorageUrl(value.path)
  return url ? <img src={url} alt="" className={className} /> : fallback
}

/**
 * v2's "Event Banner": a large preview of the chosen banner, the three stock
 * banners (one per part of the day), the saved one and an upload.
 */
export function EventBannerField({
  value,
  onChange,
  savedPath,
  disabled,
}: EventBannerFieldProps) {
  const inputId = useId()
  const [error, setError] = useState<string>()
  const isChosen = (path: string) =>
    value.kind === "path" && value.path === path
  const savedIsCustom =
    Boolean(savedPath) &&
    !DEFAULT_EVENT_IMAGES.some((image) => image.path === savedPath)

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-[16/7] w-full overflow-hidden rounded-xl border border-brand-outline bg-brand-surface">
        <BannerImage
          value={value}
          className="size-full object-cover"
          fallback={
            <div className="flex size-full flex-col items-center justify-center gap-1 text-sm text-muted-foreground">
              <Icon icon="mingcute:pic-line" className="size-8" />
              No banner: the stock one for the time of day is shown
            </div>
          }
        />
        <label
          htmlFor={inputId}
          className={cn(
            "absolute right-3 bottom-3 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-white/95 px-3.5 text-sm font-medium text-primary shadow-sm backdrop-blur-sm transition-colors focus-within:ring-3 focus-within:ring-ring/50 hover:bg-white",
            disabled && "pointer-events-none opacity-50"
          )}
        >
          <Icon icon="mingcute:upload-2-line" className="size-4" />
          Upload from library
        </label>
      </div>

      <div
        role="group"
        aria-label="Stock banners"
        className="flex gap-2 overflow-x-auto pb-1"
      >
        {DEFAULT_EVENT_IMAGES.map((image, index) => (
          <button
            key={image.path}
            type="button"
            aria-label={`${TIME_OF_DAY[index]} banner`}
            aria-pressed={isChosen(image.path)}
            disabled={disabled}
            onClick={() => onChange({ kind: "path", path: image.path })}
            className={TILE_CLASS}
          >
            <img src={image.url} alt="" className="size-full object-cover" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-1.5 pt-3 pb-1 text-left text-[11px] font-medium text-white">
              {TIME_OF_DAY[index]}
            </span>
          </button>
        ))}
        {savedIsCustom && savedPath && (
          <button
            type="button"
            aria-label="Current banner"
            aria-pressed={isChosen(savedPath)}
            disabled={disabled}
            onClick={() => onChange({ kind: "path", path: savedPath })}
            className={TILE_CLASS}
          >
            <img
              src={resolveStorageUrl(savedPath)}
              alt=""
              className="size-full object-cover"
            />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-1.5 pt-3 pb-1 text-left text-[11px] font-medium text-white">
              Current
            </span>
          </button>
        )}
        {value.kind === "upload" && (
          <div className={cn(TILE_CLASS, "border-primary")}>
            <ImagePreview
              file={value.file}
              className="size-full object-cover"
            />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-1.5 pt-3 pb-1 text-left text-[11px] font-medium text-white">
              Uploaded
            </span>
          </div>
        )}
      </div>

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
      {error ? (
        <FieldError>{error}</FieldError>
      ) : (
        <FieldDescription className="text-xs">
          JPG, PNG or WebP, up to 5 MB. A wide image works best.
        </FieldDescription>
      )}
    </div>
  )
}
