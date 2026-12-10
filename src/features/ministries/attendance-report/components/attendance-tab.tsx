import { useMemo, useState } from "react"
import { Icon } from "@iconify/react"

import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { AttendanceBreakdownSheet } from "@/features/ministries/attendance-report/components/attendance-breakdown-sheet"
import { useAttendanceReport } from "@/features/ministries/attendance-report/hooks/use-attendance-report"
import type {
  GroupAttendance,
  PersonAttendance,
} from "@/features/ministries/attendance-report/types/report.types"
import {
  buildReportGroups,
  filterGroups,
  getReportYears,
  REPORT_ROLE_LABELS,
} from "@/features/ministries/attendance-report/utils/report.utils"
import { useDebounce } from "@/hooks/use-debounce"
import { PermissionDeniedError, getErrorMessage } from "@/lib/errors"
import { cn } from "@/lib/utils"

const YEARS = getReportYears()
const YEAR_ITEMS = YEARS.map((year) => ({
  value: String(year),
  label: String(year),
}))

/**
 * Who came to the ministry's events in a year: every group member with their
 * household, then everyone else. Ministry managers with the export key only.
 */
export function AttendanceTab({ ministryId }: { ministryId: string }) {
  const [year, setYear] = useState(YEARS[0])
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebounce(search, 300)
  const [selected, setSelected] = useState<PersonAttendance | null>(null)
  const report = useAttendanceReport(ministryId, year)

  const groups = useMemo(
    () => (report.data ? buildReportGroups(report.data) : null),
    [report.data]
  )
  const families = filterGroups(groups?.families ?? [], debouncedSearch)
  const others = filterGroups(groups?.others ?? [], debouncedSearch)

  const othersCount =
    report.data?.other_attendees.reduce(
      (count, group) => count + group.people.length,
      0
    ) ?? 0

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <InputGroup className="h-10 rounded-full bg-white sm:flex-1">
          <InputGroupAddon>
            <Icon icon="mingcute:search-line" />
          </InputGroupAddon>
          <InputGroupInput
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search names"
            aria-label="Search names"
          />
        </InputGroup>
        <Select
          items={YEAR_ITEMS}
          value={String(year)}
          onValueChange={(value) => value && setYear(Number(value))}
        >
          <SelectTrigger
            className="w-full bg-white pr-3 pl-3.5 data-[size=default]:h-10 sm:w-36"
            aria-label="Year"
          >
            <Icon
              icon="mingcute:calendar-line"
              className="text-muted-foreground"
            />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {YEAR_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      {report.isPending ? (
        <ReportSkeleton />
      ) : report.isError ? (
        report.error instanceof PermissionDeniedError ? (
          <ReportNotice
            icon="mingcute:lock-line"
            title="No access"
            description="Only this ministry's coordinators with the attendance export permission can view this report."
          />
        ) : (
          <Empty className="border border-brand-outline bg-white">
            <EmptyHeader>
              <EmptyTitle>Couldn't load the report</EmptyTitle>
              <EmptyDescription>
                {getErrorMessage(report.error)} Check your connection and try
                again.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="outline" onClick={() => report.refetch()}>
                Try again
              </Button>
            </EmptyContent>
          </Empty>
        )
      ) : report.data.group_count === 0 ? (
        <ReportNotice
          icon="mingcute:group-3-line"
          title="No groups yet"
          description="Create a group and add members to see their attendance."
        />
      ) : report.data.members.length === 0 ? (
        <ReportNotice
          icon="mingcute:user-3-line"
          title="No members yet"
          description="Add members to this ministry's groups to see their attendance."
        />
      ) : (
        <div
          className={cn(
            "flex flex-col gap-4 transition-opacity",
            report.isPlaceholderData && "opacity-60"
          )}
        >
          <dl className="grid grid-cols-3 divide-x divide-brand-outline rounded-xl border border-brand-outline bg-white py-3 shadow-card">
            <Stat label="Members" value={report.data.members.length} />
            <Stat label="Others" value={othersCount} />
            <Stat label="Events" value={report.data.events.length} />
          </dl>

          {report.data.events.length === 0 && (
            <p className="rounded-xl border border-dashed border-brand-outline bg-white p-4 text-center text-sm text-muted-foreground">
              No events held yet in {year}.
            </p>
          )}

          {families.length === 0 && others.length === 0 ? (
            <ReportNotice
              icon="mingcute:search-line"
              title="No one matches your search"
            />
          ) : (
            <>
              <ReportSection
                title="Members & families"
                groups={families}
                onSelect={setSelected}
              />
              <ReportSection
                title="Other attendees"
                groups={others}
                onSelect={setSelected}
              />
            </>
          )}
        </div>
      )}

      <AttendanceBreakdownSheet
        person={selected}
        onOpenChange={(open) => !open && setSelected(null)}
      />
    </div>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col items-center gap-0.5 px-2">
      <dd className="text-xl font-bold text-primary tabular-nums">{value}</dd>
      <dt className="text-xs text-muted-foreground">{label}</dt>
    </div>
  )
}

function ReportSection({
  title,
  groups,
  onSelect,
}: {
  title: string
  groups: GroupAttendance[]
  onSelect: (person: PersonAttendance) => void
}) {
  if (groups.length === 0) return null

  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {title}
      </h3>
      <ul className="flex flex-col overflow-hidden rounded-xl border border-brand-outline bg-white shadow-card">
        {groups.flatMap((group) =>
          group.people.map((person, index) => (
            <li
              key={`${group.id}-${person.id}`}
              className={cn(
                "border-brand-outline",
                // A rule runs full width above each household.
                index === 0 && "border-t first:border-t-0"
              )}
            >
              <PersonRow
                person={person}
                // Relatives sit under whoever leads the household.
                indented={person.role !== "member" && index > 0}
                onClick={() => onSelect(person)}
              />
            </li>
          ))
        )}
      </ul>
    </section>
  )
}

function PersonRow({
  person,
  indented,
  onClick,
}: {
  person: PersonAttendance
  indented: boolean
  onClick: () => void
}) {
  const percent = person.total
    ? Math.round((person.attended / person.total) * 100)
    : 0

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 px-3 py-3 text-left transition-colors outline-none hover:bg-brand-surface/60 focus-visible:bg-brand-surface sm:px-4",
        indented && "pl-9 sm:pl-12"
      )}
    >
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-tint text-xs font-semibold text-primary",
          indented && "size-8"
        )}
        aria-hidden
      >
        {person.role === "child" ? (
          <Icon icon="mingcute:baby-line" className="size-4" />
        ) : (
          nameInitials(person.name)
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-medium text-primary">
          {person.name}
        </span>
        <span className="text-xs text-muted-foreground">
          {REPORT_ROLE_LABELS[person.role]}
        </span>
      </span>
      <span className="flex w-24 shrink-0 flex-col items-end gap-1.5 sm:w-32">
        <span className="text-xs font-medium text-primary tabular-nums">
          {person.attended} of {person.total}
        </span>
        <span
          className="h-1.5 w-full overflow-hidden rounded-full bg-brand-tint"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={person.total}
          aria-valuenow={person.attended}
          aria-label={`${person.name} attended ${person.attended} of ${person.total} events`}
        >
          <span
            className="block h-full rounded-full bg-primary"
            style={{ width: `${percent}%` }}
          />
        </span>
      </span>
      <Icon
        icon="mingcute:right-line"
        className="size-4 shrink-0 text-muted-foreground"
      />
    </button>
  )
}

function ReportNotice({
  icon,
  title,
  description,
}: {
  icon: string
  title: string
  description?: string
}) {
  return (
    <Empty className="border border-brand-outline bg-white">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon icon={icon} />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        {description && <EmptyDescription>{description}</EmptyDescription>}
      </EmptyHeader>
    </Empty>
  )
}

function ReportSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true">
      <Skeleton className="h-[4.5rem] w-full rounded-xl" />
      <div className="flex flex-col overflow-hidden rounded-xl border border-brand-outline bg-white">
        {Array.from({ length: 6 }, (_, i) => (
          <div
            key={i}
            className="flex items-center gap-3 border-b border-brand-outline px-4 py-3 last:border-b-0"
          >
            <Skeleton className="size-9 rounded-full" />
            <div className="flex flex-1 flex-col gap-1.5">
              <Skeleton className="h-3.5 w-36" />
              <Skeleton className="h-3 w-16" />
            </div>
            <Skeleton className="h-6 w-24" />
          </div>
        ))}
      </div>
    </div>
  )
}

/** "Jane Mary Doe" → "JD". */
function nameInitials(name: string) {
  const parts = name.trim().split(/\s+/)
  const first = parts[0]?.charAt(0) ?? ""
  const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : ""
  return (first + last).toUpperCase()
}
