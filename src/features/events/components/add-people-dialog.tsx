import { useMemo, useState } from "react"
import { Icon } from "@iconify/react"
import { format, parseISO } from "date-fns"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  useAddAttendees,
  useAddPeopleByHand,
  usePreviousAttendees,
  useRecordList,
} from "@/features/events/hooks/use-event-people"
import {
  manualPeopleSchema,
  type ManualPeopleInput,
} from "@/features/events/schemas/event.schema"
import type { AttendeeToAdd } from "@/features/events/services/attendance.service"
import type { AttendeeType } from "@/features/events/types/attendance.types"
import { groupRecordList } from "@/features/events/utils/attendance.utils"
import { useDebounce } from "@/hooks/use-debounce"
import { fullName } from "@/lib/format"
import { cn } from "@/lib/utils"

type Source = "families" | "recent" | "manual"

interface AddPeopleDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  eventId: string
}

/**
 * Adds people to the list as present: from the parish's families, from
 * recent events with the same name, or typed in by hand.
 */
export function AddPeopleDialog({
  open,
  onOpenChange,
  eventId,
}: AddPeopleDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="h-[min(42rem,92dvh)] grid-rows-[auto_minmax(0,1fr)] gap-0 p-0 text-primary sm:max-w-lg">
        <DialogHeader className="gap-0.5 border-b px-4 py-5 sm:px-6">
          <DialogTitle className="text-2xl font-bold text-primary">
            Add Attendee
          </DialogTitle>
          <DialogDescription className="text-base text-foreground/80">
            Everyone you add is marked present now.
          </DialogDescription>
        </DialogHeader>
        {open && (
          <AddPeopleBody eventId={eventId} onDone={() => onOpenChange(false)} />
        )}
      </DialogContent>
    </Dialog>
  )
}

function AddPeopleBody({
  eventId,
  onDone,
}: {
  eventId: string
  onDone: () => void
}) {
  const [source, setSource] = useState<Source>("families")
  return (
    <div className="flex min-h-0 flex-col">
      <div className="shrink-0 border-b border-brand-outline px-4 py-3 sm:px-6">
        <Tabs
          value={source}
          onValueChange={(value) => setSource(value as Source)}
        >
          <TabsList className="w-full group-data-horizontal/tabs:h-auto">
            <TabsTrigger value="families" className={TAB}>
              Family
            </TabsTrigger>
            <TabsTrigger value="recent" className={TAB}>
              Previous
            </TabsTrigger>
            <TabsTrigger value="manual" className={TAB}>
              Add Record Manually
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      {source === "manual" ? (
        <ManualForm eventId={eventId} onDone={onDone} />
      ) : (
        <PickFromRecords
          key={source}
          eventId={eventId}
          source={source}
          onDone={onDone}
        />
      )}
    </div>
  )
}

const TAB =
  "h-auto min-h-11 flex-1 rounded-2xl px-2 py-1.5 text-center text-base leading-tight whitespace-normal"

type Candidate = AttendeeToAdd & {
  key: string
  note: string | null
  alreadyAdded: boolean
}

function PickFromRecords({
  eventId,
  source,
  onDone,
}: {
  eventId: string
  source: "families" | "recent"
  onDone: () => void
}) {
  const [search, setSearch] = useState("")
  const debounced = useDebounce(search.trim(), 400)
  const records = useRecordList(eventId, debounced, source === "families")
  const previous = usePreviousAttendees(eventId, debounced, source === "recent")
  const query = source === "families" ? records : previous
  const add = useAddAttendees(eventId)
  const [selected, setSelected] = useState<Map<string, Candidate>>(new Map())

  // Families keep their members together; recent events list one person per row.
  const groups = useMemo<{ key: string; people: Candidate[] }[]>(() => {
    if (source === "families") {
      if (!records.data) return []
      return groupRecordList(records.data).map((family) => ({
        key: family.family_id,
        people: family.members.map((member) => ({
          key: `${member.attendee_type}:${member.id}`,
          attendee_id: member.id,
          attendee_type: member.attendee_type,
          first_name: member.first_name,
          last_name: member.last_name,
          mobile_number: member.mobile_number,
          family_id: member.family_id,
          note: member.attendee_type === "children" ? "Child" : null,
          alreadyAdded: false,
        })),
      }))
    }
    return (previous.data ?? []).map((row) => ({
      key: row.source_attendance_id,
      people: [
        {
          key: row.source_attendance_id,
          attendee_id: row.attendee_id,
          attendee_type: (row.attendee_type === "children"
            ? "children"
            : "parents") as AttendeeType,
          first_name: row.first_name,
          last_name: row.last_name,
          mobile_number: row.mobile_number,
          family_id: row.family_id,
          note: row.source_event_date
            ? `Last came ${format(parseISO(row.source_event_date), "d MMM yyyy")}`
            : null,
          alreadyAdded: row.already_added,
        },
      ],
    }))
  }, [source, records.data, previous.data])

  const toggle = (person: Candidate, checked: boolean) =>
    setSelected((previousSelected) => {
      const next = new Map(previousSelected)
      if (checked) next.set(person.key, person)
      else next.delete(person.key)
      return next
    })

  const count = selected.size
  const empty =
    source === "families"
      ? debounced
        ? "No records match your search."
        : "Everyone in the parish records is already on the list."
      : debounced
        ? "No previous attendees match your search."
        : "No attendees from previous events."

  return (
    <>
      <div className="shrink-0 px-4 pt-3 sm:px-6">
        <InputGroup className="h-12 rounded-full border-brand-outline bg-white">
          <InputGroupAddon className="pl-4">
            <Icon icon="mingcute:search-line" className="size-5" />
          </InputGroupAddon>
          <InputGroupInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Attendee"
            aria-label="Search people"
            className="text-base md:text-base"
          />
          {query.isFetching && (
            <InputGroupAddon align="inline-end" className="pr-4">
              <Spinner className="size-5" />
            </InputGroupAddon>
          )}
        </InputGroup>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 py-3 sm:px-4">
        {query.isPending ? (
          <div className="flex flex-col gap-3 px-3" aria-hidden>
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : query.isError ? (
          <p className="p-8 text-center text-base text-destructive">
            We couldn't load people. Please try again.
          </p>
        ) : groups.length === 0 ? (
          <p className="p-8 text-center text-base text-foreground/80">
            {empty}
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {groups.map((group) => (
              <li
                key={group.key}
                className={cn(
                  group.people.length > 1 &&
                    "rounded-xl border border-brand-outline py-1"
                )}
              >
                <ul className="flex flex-col">
                  {group.people.map((person) => {
                    return (
                      <li key={person.key}>
                        <label
                          className={cn(
                            "flex min-h-14 items-center gap-4 rounded-xl px-3 py-2 hover:bg-brand-surface has-data-checked:bg-brand-tint",
                            person.alreadyAdded
                              ? "cursor-not-allowed"
                              : "cursor-pointer"
                          )}
                        >
                          <Checkbox
                            checked={selected.has(person.key)}
                            disabled={person.alreadyAdded || add.isPending}
                            onCheckedChange={(checked) =>
                              toggle(person, checked)
                            }
                            className="size-6 rounded-md border-2 border-primary/40 [&_svg]:size-4"
                          />
                          <span className="flex min-w-0 flex-1 flex-col">
                            <span className="truncate text-base font-semibold text-primary">
                              {fullName(person)}
                            </span>
                            <span className="truncate text-sm text-foreground/80">
                              {person.alreadyAdded
                                ? "Already on the list"
                                : [person.note, person.mobile_number]
                                    .filter(Boolean)
                                    .join(", ") || " "}
                            </span>
                          </span>
                        </label>
                      </li>
                    )
                  })}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </div>

      <DialogFooter className="m-0 flex-row flex-wrap items-center gap-3 rounded-none border-t bg-transparent px-4 py-4 sm:px-6">
        <span
          className="mr-auto text-base font-medium text-primary"
          aria-live="polite"
        >
          {count === 0 ? "No one selected yet" : `${count} selected`}
        </span>
        <DialogClose
          render={
            <Button
              variant="outline"
              className="h-12 text-base"
              disabled={add.isPending}
            >
              Cancel
            </Button>
          }
        />
        <Button
          className="h-12 text-base"
          disabled={count === 0 || add.isPending}
          onClick={() =>
            add.mutate(
              [...selected.values()].map((person) => ({
                attendee_id: person.attendee_id,
                attendee_type: person.attendee_type,
                first_name: person.first_name,
                last_name: person.last_name,
                mobile_number: person.mobile_number,
                family_id: person.family_id,
              })),
              { onSuccess: onDone }
            )
          }
        >
          {add.isPending && <Spinner />}
          {count <= 1 ? "Add person" : `Add ${count} people`}
        </Button>
      </DialogFooter>
    </>
  )
}

type ManualRow = ManualPeopleInput["people"][number]

const newRow = (type: AttendeeType): ManualRow => ({
  type,
  name: "",
  mobile: "",
})

/**
 * People who aren't in the parish records, added as one new family, laid
 * out as the mobile app's manual record form: Parents, then Children.
 */
function ManualForm({
  eventId,
  onDone,
}: {
  eventId: string
  onDone: () => void
}) {
  const add = useAddPeopleByHand(eventId)
  const [rows, setRows] = useState<ManualRow[]>([newRow("parents")])
  const [attempted, setAttempted] = useState(false)
  const parsed = manualPeopleSchema.safeParse({ people: rows })
  const errors = new Map<string, string>()
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = issue.path.slice(1).join(".")
      if (!errors.has(key)) errors.set(key, issue.message)
    }
  }
  const show = (key: string) => (attempted ? errors.get(key) : undefined)

  const update = (index: number, change: Partial<ManualRow>) =>
    setRows((previous) =>
      previous.map((row, i) => (i === index ? { ...row, ...change } : row))
    )
  const remove = (index: number) =>
    setRows((previous) => previous.filter((_, i) => i !== index))
  const append = (type: AttendeeType) =>
    setRows((previous) => [...previous, newRow(type)])

  // Each person keeps their index in `rows`, which the errors are keyed by.
  const indexed = rows.map((row, index) => ({ row, index }))
  const count = rows.length

  return (
    <>
      <form
        id="manual-people"
        noValidate
        className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 py-4 sm:px-6"
        onSubmit={(e) => {
          e.preventDefault()
          setAttempted(true)
          if (!parsed.success) return
          add.mutate(parsed.data.people, { onSuccess: onDone })
        }}
      >
        <p className="text-base text-foreground/80">
          For people who aren't on the record list. They'll be timed in as soon
          as you add them.
        </p>

        {(["parents", "children"] as const).map((type) => {
          const people = indexed.filter(({ row }) => row.type === type)
          const noun = type === "parents" ? "Parent" : "Child"
          return (
            <fieldset key={type} className="flex flex-col gap-3">
              <legend className="mb-3 text-lg font-bold text-primary">
                {type === "parents" ? "Parents" : "Children"}
              </legend>
              {people.map(({ row, index }, position) => (
                <div
                  key={index}
                  className="flex flex-col gap-3 rounded-xl border border-brand-outline p-3"
                >
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor={`manual-${index}-name`}
                        className="text-base font-medium text-primary"
                      >
                        Name
                      </label>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove ${noun.toLowerCase()} ${position + 1}`}
                        className="-my-1 size-9 text-foreground/80"
                        onClick={() => remove(index)}
                      >
                        <Icon icon="mingcute:close-line" className="size-5" />
                      </Button>
                    </div>
                    <Input
                      id={`manual-${index}-name`}
                      value={row.name}
                      onChange={(e) => update(index, { name: e.target.value })}
                      placeholder={type === "parents" ? "John Doe" : "Jane Doe"}
                      autoComplete={type === "parents" ? "name" : "off"}
                      aria-invalid={Boolean(show(`${index}.name`))}
                      className="h-11 text-base md:text-base"
                    />
                    {show(`${index}.name`) && (
                      <FieldError>{show(`${index}.name`)}</FieldError>
                    )}
                  </div>
                  {type === "parents" && (
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor={`manual-${index}-mobile`}
                        className="text-base font-medium text-primary"
                      >
                        Mobile Number{" "}
                        <span className="font-normal text-foreground/70">
                          (Optional)
                        </span>
                      </label>
                      <Input
                        id={`manual-${index}-mobile`}
                        value={row.mobile}
                        onChange={(e) =>
                          update(index, { mobile: e.target.value })
                        }
                        placeholder="07123 456789"
                        inputMode="tel"
                        autoComplete="tel"
                        aria-invalid={Boolean(show(`${index}.mobile`))}
                        className="h-11 text-base md:text-base"
                      />
                      {show(`${index}.mobile`) && (
                        <FieldError>{show(`${index}.mobile`)}</FieldError>
                      )}
                    </div>
                  )}
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                className="h-11 self-start text-base"
                onClick={() => append(type)}
              >
                <Icon icon="mingcute:add-line" className="size-5" />
                {people.length > 0 ? `Add Another ${noun}` : `Add ${noun}`}
              </Button>
            </fieldset>
          )
        })}
      </form>

      <DialogFooter className="m-0 flex-row justify-end gap-3 rounded-none border-t bg-transparent px-4 py-4 sm:px-6">
        <DialogClose
          render={
            <Button
              variant="outline"
              className="h-12 text-base"
              disabled={add.isPending}
            >
              Cancel
            </Button>
          }
        />
        <Button
          type="submit"
          form="manual-people"
          className="h-12 text-base"
          disabled={count === 0 || add.isPending}
        >
          {add.isPending && <Spinner />}
          {add.isPending
            ? "Saving…"
            : count === 0
              ? "Add a Parent or Child"
              : `Add ${count} ${count === 1 ? "Person" : "People"}`}
        </Button>
      </DialogFooter>
    </>
  )
}
