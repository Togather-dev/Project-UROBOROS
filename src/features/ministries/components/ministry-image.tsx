import { Icon } from "@iconify/react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { resolveStorageUrl } from "@/lib/storage"
import { cn } from "@/lib/utils"

interface MinistryImageProps {
  /** Bucket-relative path (or full URL) from `image_url`. */
  path: string | null | undefined
  /** Rounded square for ministries, circle for groups. */
  shape?: "square" | "circle"
  className?: string
}

/** A ministry or group picture with a church-icon fallback. */
export function MinistryImage({
  path,
  shape = "square",
  className,
}: MinistryImageProps) {
  const src = resolveStorageUrl(path)
  const rounded = shape === "square" ? "rounded-lg" : "rounded-full"

  return (
    <Avatar
      className={cn("size-10 after:hidden", rounded, className)}
      aria-hidden
    >
      {src && <AvatarImage src={src} alt="" className={rounded} />}
      <AvatarFallback className={cn("bg-brand-tint text-primary", rounded)}>
        <Icon icon="mingcute:church-line" className="size-1/2" />
      </AvatarFallback>
    </Avatar>
  )
}
