import type { ReactNode } from "react"
import { Icon } from "@iconify/react"

import { BannerImage } from "@/features/events/components/event-banner-field"
import type { RecurrenceValue } from "@/features/events/schemas/event.schema"
import {
  formatEventTime,
  formatLongDate,
} from "@/features/events/utils/event-dates"
import {
  defaultImageFor,
  describeRecurrence,
} from "@/features/events/utils/event.utils"
import type { ImageSelection } from "@/features/ministries/types/ministry.types"

interface EventFormPreviewProps {
  banner: ImageSelection
  name: string
  category: string
  ministryName: string | null
  isPublic: boolean
  date: string
  time: string | null
  recurrence: RecurrenceValue | null
  volunteerCount: number
}

/** How the event will look to parishioners, updated as the form is filled. */
export function EventFormPreview({
  banner,
  name,
  category,
  ministryName,
  isPublic,
  date,
  time,
  recurrence,
  volunteerCount,
}: EventFormPreviewProps) {
  const dbTime = time ? `${time}:00` : null

  return (
    <div className="flex flex-col gap-3">
      <p className="px-1 text-xs font-medium text-muted-foreground">Preview</p>
      <div className="overflow-hidden rounded-2xl border border-brand-outline bg-white shadow-card">
        <BannerImage
          value={banner}
          className="aspect-[16/9] w-full bg-brand-tint object-cover"
          fallback={
            <img
              src={defaultImageFor(dbTime).url}
              alt=""
              className="aspect-[16/9] w-full bg-brand-tint object-cover"
            />
          }
        />
        <div className="flex flex-col gap-3 p-4">
          <div className="flex flex-col gap-1">
            {category && (
              <span className="text-xs font-medium text-muted-foreground">
                {category}
              </span>
            )}
            <h3
              className={
                name.trim()
                  ? "text-lg leading-snug font-bold text-primary"
                  : "text-lg leading-snug font-bold text-primary/30"
              }
            >
              {name.trim() || "Event Name"}
            </h3>
          </div>
          <ul className="flex flex-col gap-2 text-sm">
            <Line icon="mingcute:calendar-2-line">
              {date ? formatLongDate(date) : <Muted>Date not set</Muted>}
            </Line>
            <Line icon="mingcute:time-line">
              {time ? formatEventTime(dbTime) : <Muted>No set time</Muted>}
            </Line>
            {recurrence && (
              <Line icon="mingcute:repeat-line">
                {describeRecurrence(recurrence)}
              </Line>
            )}
            <Line icon="mingcute:church-line">
              {isPublic ? (
                (ministryName ?? "Parish")
              ) : ministryName ? (
                ministryName
              ) : (
                <Muted>Ministry not chosen</Muted>
              )}
            </Line>
            <Line
              icon={isPublic ? "mingcute:world-2-line" : "mingcute:lock-line"}
            >
              {isPublic ? "Public" : "Private"}
            </Line>
            {volunteerCount > 0 && (
              <Line icon="mingcute:hand-heart-line">
                {volunteerCount}{" "}
                {volunteerCount === 1 ? "volunteer" : "volunteers"}
              </Line>
            )}
          </ul>
        </div>
      </div>
    </div>
  )
}

function Line({ icon, children }: { icon: string; children: ReactNode }) {
  return (
    <li className="flex items-start gap-2.5 font-medium text-primary">
      <Icon
        icon={icon}
        className="mt-0.5 size-4 shrink-0 text-muted-foreground"
        aria-hidden
      />
      <span className="min-w-0">{children}</span>
    </li>
  )
}

function Muted({ children }: { children: ReactNode }) {
  return <span className="font-normal text-muted-foreground">{children}</span>
}
