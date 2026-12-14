import { useState } from "react"
import { Icon } from "@iconify/react"
import { format } from "date-fns"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import {
  defaultBirthMonth,
  isFutureMonth,
  toBirthdayKey,
  toMonthYear,
  type MonthYear,
} from "@/features/profile/utils/birthday"
import { cn } from "@/lib/utils"

const MONTHS = Array.from({ length: 12 }, (_, i) => ({
  value: i + 1,
  short: format(new Date(2026, i, 1), "MMM"),
  long: format(new Date(2026, i, 1), "MMMM"),
}))

const EARLIEST_YEAR = 1900

interface BirthMonthDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Saved `date` value, day pinned to the 1st. */
  value: string | null
  onSave: (birthday: string) => void
  isPending: boolean
}

/** Birth month and year: a year stepper (or jump to a year), then a month grid. */
export function BirthMonthDialog({
  open,
  onOpenChange,
  ...props
}: BirthMonthDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 p-0 text-primary sm:max-w-sm">
        {open && <BirthMonthBody {...props} />}
      </DialogContent>
    </Dialog>
  )
}

function BirthMonthBody({
  value,
  onSave,
  isPending,
}: Omit<BirthMonthDialogProps, "open" | "onOpenChange">) {
  const saved = value ? toMonthYear(value) : null
  const thisYear = new Date().getFullYear()
  const [year, setYear] = useState((saved ?? defaultBirthMonth()).year)
  const [picked, setPicked] = useState<MonthYear | null>(saved)
  const years = Array.from(
    { length: thisYear - EARLIEST_YEAR + 1 },
    (_, i) => thisYear - i
  )
  const unchanged =
    picked &&
    saved &&
    picked.year === saved.year &&
    picked.month === saved.month

  return (
    <>
      <DialogHeader className="gap-0.5 border-b px-6 py-5">
        <DialogTitle className="text-xl font-bold text-primary">
          Birth Month & Year
        </DialogTitle>
        <DialogDescription>Only the month and year are kept.</DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-4 px-6 py-5">
        <div className="flex items-center justify-between gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="size-11 text-primary"
            aria-label="Previous year"
            disabled={year <= EARLIEST_YEAR}
            onClick={() => setYear((y) => y - 1)}
          >
            <Icon icon="mingcute:left-line" className="size-5" />
          </Button>
          <Select
            value={String(year)}
            onValueChange={(next) => setYear(Number(next))}
          >
            <SelectTrigger
              aria-label="Year"
              className="h-11 min-w-28 justify-center border-brand-outline text-lg font-bold text-primary tabular-nums"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-h-72">
              {years.map((option) => (
                <SelectItem key={option} value={String(option)}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="ghost"
            size="icon"
            className="size-11 text-primary"
            aria-label="Next year"
            disabled={year >= thisYear}
            onClick={() => setYear((y) => y + 1)}
          >
            <Icon icon="mingcute:right-line" className="size-5" />
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Month">
          {MONTHS.map((month) => {
            const candidate = { year, month: month.value }
            const selected =
              picked?.year === year && picked.month === month.value
            return (
              <button
                key={month.value}
                type="button"
                aria-label={`${month.long} ${year}`}
                aria-pressed={selected}
                disabled={isFutureMonth(candidate)}
                onClick={() => setPicked(candidate)}
                className={cn(
                  "h-12 rounded-xl border text-base font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:border-dashed disabled:text-muted-foreground",
                  selected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-brand-outline bg-white text-primary hover:bg-brand-surface"
                )}
              >
                {month.short}
              </button>
            )
          })}
        </div>

        <p className="text-center text-muted-foreground" aria-live="polite">
          {picked
            ? `${MONTHS[picked.month - 1].long} ${picked.year}`
            : "Choose a month"}
        </p>
      </div>

      <DialogFooter className="m-0 flex-row gap-3 rounded-none border-t bg-transparent px-6 py-4">
        <DialogClose
          render={
            <Button variant="outline" disabled={isPending}>
              Cancel
            </Button>
          }
        />
        <Button
          disabled={!picked || Boolean(unchanged) || isPending}
          onClick={() => picked && onSave(toBirthdayKey(picked))}
        >
          {isPending && <Spinner />}
          Update
        </Button>
      </DialogFooter>
    </>
  )
}
