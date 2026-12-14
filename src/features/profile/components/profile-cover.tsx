import { Icon } from "@iconify/react"

import parishBanner from "@/assets/images/SaintLaurence_bg.png"
import { UserAvatar } from "@/components/common/UserAvatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { fullName } from "@/lib/format"
import type { Profile } from "@/types/user.types"

interface ProfileCoverProps {
  profile: Profile
  email: string | undefined
  onEdit: () => void
}

function Cover() {
  return (
    <div
      className="relative h-32 overflow-hidden rounded-2xl bg-brand-tint bg-cover bg-no-repeat md:h-52"
      style={{
        backgroundImage: `url(${parishBanner})`,
        backgroundPosition: "center 87%",
      }}
    >
      <div className="absolute inset-0 bg-linear-to-t from-primary/40 to-transparent" />
    </div>
  )
}

/**
 * The parish cover across the top of the profile, as on Staging: the avatar
 * overlaps its bottom-left edge, with the name, email, role and Edit Profile.
 */
export function ProfileCover({ profile, email, onEdit }: ProfileCoverProps) {
  const role = profile.role.charAt(0).toUpperCase() + profile.role.slice(1)

  return (
    <section aria-label="Your account">
      <Cover />
      <div className="flex flex-col gap-4 px-4 sm:flex-row sm:items-end sm:justify-between md:px-8">
        <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end sm:gap-5">
          <UserAvatar
            person={profile}
            // Solid, as Staging's avatar: the shared fallback fill is
            // translucent and would let the cover show through.
            className="-mt-12 size-24 shrink-0 bg-white ring-4 ring-white md:-mt-16 md:size-32"
            fallbackClassName="bg-primary text-2xl text-primary-foreground md:text-4xl"
          />
          <div className="flex min-w-0 flex-col items-start gap-1.5 sm:pb-1">
            <h2 className="max-w-full truncate text-xl font-bold text-primary md:text-2xl">
              {fullName(profile, "Your name")}
            </h2>
            {email && (
              <p className="max-w-full truncate text-muted-foreground">
                {email}
              </p>
            )}
            <Badge className="h-6 bg-brand-tint px-2.5 font-semibold text-primary ring-1 ring-brand-outline">
              {role}
            </Badge>
          </div>
        </div>
        <Button onClick={onEdit} className="w-full shrink-0 sm:mb-1 sm:w-auto">
          <Icon icon="mingcute:edit-2-line" />
          Edit Profile
        </Button>
      </div>
    </section>
  )
}

/** The cover's shape while the profile loads. */
export function ProfileCoverSkeleton() {
  return (
    <div aria-hidden>
      <Skeleton className="h-32 w-full rounded-2xl md:h-52" />
      <div className="flex flex-col gap-3 px-4 sm:flex-row sm:items-end sm:gap-5 md:px-8">
        <div className="-mt-12 size-24 shrink-0 rounded-full bg-white ring-4 ring-white md:-mt-16 md:size-32">
          <Skeleton className="size-full rounded-full" />
        </div>
        <div className="flex flex-col gap-2 sm:pb-1">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-56" />
        </div>
      </div>
    </div>
  )
}
