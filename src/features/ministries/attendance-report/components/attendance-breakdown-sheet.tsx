import { Icon } from "@iconify/react"

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import type { PersonAttendance } from "@/features/ministries/attendance-report/types/report.types"
import {
  formatEventDate,
  REPORT_ROLE_LABELS,
} from "@/features/ministries/attendance-report/utils/report.utils"
import { cn } from "@/lib/utils"

interface AttendanceBreakdownSheetProps {
  person: PersonAttendance | null
  onOpenChange: (open: boolean) => void
}

/** One person's present/absent status at each of the year's events. */
export function AttendanceBreakdownSheet({
  person,
  onOpenChange,
}: AttendanceBreakdownSheetProps) {
  return (
    <Sheet open={person !== null} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 p-0 text-primary sm:max-w-md data-[side=right]:sm:max-w-md">
        {person && (
          <>
            <SheetHeader className="gap-0.5 border-b border-brand-outline px-5 py-5">
              <SheetTitle className="pr-8 text-lg font-bold text-primary">
                {person.name}
              </SheetTitle>
              <SheetDescription>
                {REPORT_ROLE_LABELS[person.role]} · {person.attended}/
                {person.total} events
              </SheetDescription>
            </SheetHeader>
            <ul className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-2">
              {person.statuses.map(({ event, present }) => (
                <li
                  key={event.id}
                  className="flex items-center gap-3 border-b border-brand-outline py-3 last:border-b-0"
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-sm font-medium">
                      {event.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatEventDate(event.date)}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
                      present
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    <Icon
                      icon={
                        present ? "mingcute:check-line" : "mingcute:close-line"
                      }
                      className="size-3.5"
                    />
                    {present ? "Present" : "Absent"}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
