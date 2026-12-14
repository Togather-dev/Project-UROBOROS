import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { initials } from "@/lib/format"
import { resolveStorageUrl } from "@/lib/storage"
import { cn } from "@/lib/utils"

interface UserAvatarProps {
  person:
    | {
        first_name?: string | null
        last_name?: string | null
        profile_picture_url?: string | null
      }
    | null
    | undefined
  size?: "default" | "sm" | "lg"
  className?: string
  /** For a large avatar, e.g. bigger initials. */
  fallbackClassName?: string
}

/** Profile picture (storage path or full URL) with an initials fallback. */
export function UserAvatar({
  person,
  size,
  className,
  fallbackClassName,
}: UserAvatarProps) {
  const src = resolveStorageUrl(person?.profile_picture_url)

  return (
    <Avatar size={size} className={className}>
      {src && <AvatarImage src={src} alt="" />}
      <AvatarFallback
        className={cn(
          "bg-secondary font-medium text-primary",
          fallbackClassName
        )}
      >
        {initials(person)}
      </AvatarFallback>
    </Avatar>
  )
}
