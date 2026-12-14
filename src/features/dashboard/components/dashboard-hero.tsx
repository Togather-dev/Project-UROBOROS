import { Icon } from "@iconify/react"

import parishBanner from "@/assets/images/SaintLaurence_bg.png"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

interface DashboardHeroProps {
  /** "Good morning, Franklin". */
  greeting: string
  /** "Monday 14 December". */
  date: string
  /** "4 events this week · 6 things waiting for you"; omitted while loading. */
  briefing?: string
  /** A coordinator's ministries; empty for the whole parish. */
  chips?: string[]
  className?: string
}

/**
 * The parish illustration across the top, with the greeting and the day's
 * briefing on a peach wash at the left so the brown text stays legible over
 * the sky. Its bottom is left clear for the headline tiles to overlap.
 */
export function DashboardHero({
  greeting,
  date,
  briefing,
  chips = [],
  className,
}: DashboardHeroProps) {
  return (
    <header
      className={cn(
        "relative overflow-hidden rounded-3xl bg-[#fde3d6] bg-cover bg-no-repeat",
        className
      )}
      style={{
        backgroundImage: `url(${parishBanner})`,
        // The church and St Laurence sit bottom right.
        backgroundPosition: "right 88%",
      }}
    >
      <div
        className="absolute inset-0 bg-linear-to-r from-[#fde3d6] via-[#fde3d6]/85 to-transparent sm:via-[#fde3d6]/70"
        aria-hidden
      />
      <div className="relative flex min-h-48 flex-col justify-start gap-2 px-5 pt-5 pb-16 sm:max-w-[70%] md:min-h-60 md:px-8 md:pt-8 md:pb-20">
        <p className="flex items-center gap-1.5 text-sm font-semibold tracking-wide text-primary uppercase">
          <Icon
            icon="mingcute:calendar-day-line"
            className="size-4"
            aria-hidden
          />
          {date}
        </p>
        <h1 className="text-2xl leading-tight font-bold text-primary md:text-4xl">
          {greeting}
        </h1>
        {briefing ? (
          <p className="text-base font-medium text-primary md:text-lg">
            {briefing}
          </p>
        ) : (
          <Skeleton className="h-6 w-64 max-w-full bg-white/60" />
        )}
        {chips.length > 0 && (
          <ul className="mt-1 flex flex-wrap gap-1.5" aria-label="Your scope">
            {chips.map((chip) => (
              <li
                key={chip}
                className="inline-flex h-7 items-center gap-1 rounded-full bg-white/80 px-3 text-sm font-medium text-primary ring-1 ring-brand-outline"
              >
                <Icon
                  icon="mingcute:church-line"
                  className="size-4"
                  aria-hidden
                />
                {chip}
              </li>
            ))}
          </ul>
        )}
      </div>
    </header>
  )
}
