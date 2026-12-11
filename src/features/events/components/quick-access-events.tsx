import { useState, type ComponentProps } from "react"
import { Icon } from "@iconify/react"

import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Spinner } from "@/components/ui/spinner"
import { FIELD_INPUT } from "@/features/events/components/form-field-styles"
import { useQuickAccessEvents } from "@/features/events/hooks/use-events"
import type { QuickAccessEvent } from "@/features/events/services/events.service"
import { formatEventTime } from "@/features/events/utils/event-dates"
import { cn } from "@/lib/utils"

type QuickAccessInputProps = ComponentProps<"input"> & {
  onPick: (event: QuickAccessEvent) => void
}

/**
 * Event Name with Staging's quick access dropdown: the box stays free text,
 * and the chevron lists saved regular events (Sunday Mass…) whose name,
 * visibility, time and category fill the form in one go.
 */
export function QuickAccessInput({
  onPick,
  className,
  disabled,
  ...inputProps
}: QuickAccessInputProps) {
  const [open, setOpen] = useState(false)
  const { data, isPending, isError, refetch } = useQuickAccessEvents(open)

  return (
    <InputGroup className={cn(FIELD_INPUT, "px-0", className)}>
      <InputGroupInput
        {...inputProps}
        disabled={disabled}
        className="h-full px-3.5 text-base md:text-base"
      />
      <InputGroupAddon align="inline-end" className="pr-0.5">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-10 text-primary aria-expanded:bg-brand-surface"
                aria-label="Choose a saved event"
                disabled={disabled}
              />
            }
          >
            <Icon icon="mingcute:down-line" className="size-5" />
          </PopoverTrigger>
          <PopoverContent
            align="end"
            className="max-h-80 w-80 max-w-[calc(100vw-2rem)] gap-0.5 overflow-y-auto p-1.5"
          >
            {isPending ? (
              <div className="grid place-content-center py-6">
                <Spinner className="size-5 text-primary" />
              </div>
            ) : isError ? (
              <div className="flex flex-col items-center gap-2 px-3 py-4 text-center">
                <p className="text-base text-destructive">
                  Failed to load events
                </p>
                <Button variant="outline" onClick={() => void refetch()}>
                  Try again
                </Button>
              </div>
            ) : data.length === 0 ? (
              <p className="px-3 py-4 text-center text-base text-foreground/80">
                No recent events found
              </p>
            ) : (
              data.map((event) => {
                const time = formatEventTime(event.event_time)
                const details = [time, event.event_category]
                  .filter(Boolean)
                  .join(" · ")
                return (
                  <button
                    key={event.id}
                    type="button"
                    className="flex min-h-11 w-full flex-col items-start justify-center rounded-lg px-3 py-2 text-left outline-none hover:bg-brand-surface focus-visible:bg-brand-surface focus-visible:ring-3 focus-visible:ring-ring/50"
                    onClick={() => {
                      onPick(event)
                      setOpen(false)
                    }}
                  >
                    <span className="text-base font-semibold text-primary">
                      {event.event_name}
                    </span>
                    {details && (
                      <span className="text-sm text-foreground/80">
                        {details}
                      </span>
                    )}
                  </button>
                )
              })
            )}
          </PopoverContent>
        </Popover>
      </InputGroupAddon>
    </InputGroup>
  )
}
