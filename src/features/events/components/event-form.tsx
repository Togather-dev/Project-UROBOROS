import { useEffect, useMemo, useState, type ReactNode } from "react"
import { Icon } from "@iconify/react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm, useWatch } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { DateField } from "@/features/events/components/date-field"
import { QuickAccessInput } from "@/features/events/components/quick-access-events"
import {
  FIELD_INPUT,
  FIELD_SELECT,
  FIELD_TEXTAREA,
} from "@/features/events/components/form-field-styles"
import { EventBannerField } from "@/features/events/components/event-banner-field"
import { EventFormPreview } from "@/features/events/components/event-form-preview"
import { RepeatField } from "@/features/events/components/repeat-field"
import {
  useEventCategories,
  useEventMinistries,
  useVolunteerCandidates,
} from "@/features/events/hooks/use-events"
import {
  eventFormSchema,
  type EventFormMode,
  type EventFormValues,
  type RecurrenceValue,
} from "@/features/events/schemas/event.schema"
import type { QuickAccessEvent } from "@/features/events/services/events.service"
import { londonToday } from "@/features/events/utils/event-dates"
import { DEFAULT_EVENT_IMAGES } from "@/features/events/utils/event.utils"
import { SelectedPeople } from "@/features/ministries/components/selected-people"
import type {
  ImageSelection,
  PersonOption,
} from "@/features/ministries/types/ministry.types"
import { cn } from "@/lib/utils"

const NAME_MAX = 120

interface EventFormProps {
  mode: EventFormMode
  defaultValues: EventFormValues
  /** The banner stored on the event or series being edited. */
  savedImagePath?: string | null
  /** The banner picked before, when coming back to the form. */
  initialImage?: ImageSelection
  /** Volunteers already on the event, so they're listed even if out of pool. */
  currentVolunteers?: PersonOption[]
  /** The date can't change (a series keeps its start date). */
  lockDate?: boolean
  /** Offer Repeat (new events and series). */
  allowRepeat?: boolean
  /** Shown above the sections, e.g. what a series edit changes. */
  notice?: ReactNode
  submitLabel: string
  /** The submit button while saving, e.g. "Creating…". */
  pendingLabel: string
  isPending: boolean
  onCancel: () => void
  onDirtyChange: (dirty: boolean) => void
  onSubmit: (values: EventFormValues, image: ImageSelection) => void
}

/**
 * Create Event, Edit Event and Edit Series. The sections and labels follow
 * the mobile app's form; beside them, a preview of how parishioners will
 * see the event.
 */
export function EventForm({
  mode,
  defaultValues,
  savedImagePath,
  initialImage,
  currentVolunteers = [],
  lockDate,
  allowRepeat,
  notice,
  submitLabel,
  pendingLabel,
  isPending,
  onCancel,
  onDirtyChange,
  onSubmit,
}: EventFormProps) {
  const { user } = useAuth()
  const schema = useMemo(() => eventFormSchema(mode), [mode])
  const form = useForm<EventFormValues>({
    resolver: zodResolver(schema),
    defaultValues,
  })
  const { control, setValue, formState } = form

  const initialImagePath =
    savedImagePath === undefined ? DEFAULT_EVENT_IMAGES[0].path : savedImagePath
  const [image, setImage] = useState<ImageSelection>(
    () => initialImage ?? { kind: "path", path: initialImagePath }
  )
  const imageChanged =
    image.kind === "upload" || image.path !== initialImagePath
  useEffect(() => {
    onDirtyChange(formState.isDirty || imageChanged)
  }, [formState.isDirty, imageChanged, onDirtyChange])

  const values = useWatch({ control }) as EventFormValues
  const { visibility, ministry_id: ministryId, has_time: hasTime } = values
  const isSeries = mode.kind === "series"
  const showRepeat = allowRepeat || isSeries
  const showVolunteers = !isSeries && hasTime && !values.recurrence

  const categories = useEventCategories()
  const { ministries, isPending: ministriesPending } = useEventMinistries()
  const poolMinistry = visibility === "private" ? ministryId || null : null
  const candidates = useVolunteerCandidates(
    poolMinistry,
    showVolunteers && (visibility === "public" || Boolean(ministryId))
  )
  // Someone assigned earlier who has since left the pool must still be
  // listed, so they can be seen and removed.
  const people = useMemo(() => {
    if (!candidates.data) return undefined
    const ids = new Set(candidates.data.map((person) => person.id))
    return [
      ...candidates.data,
      ...currentVolunteers.filter((person) => !ids.has(person.id)),
    ]
  }, [candidates.data, currentVolunteers])

  const categoryItems = (categories.data ?? []).map((category) => ({
    value: category.name,
    label: category.name,
  }))
  // A category renamed or removed since keeps showing on its events.
  const savedCategory = defaultValues.category
  if (savedCategory && !categoryItems.some((i) => i.value === savedCategory)) {
    categoryItems.unshift({ value: savedCategory, label: savedCategory })
  }
  const ministryItems = ministries.map((ministry) => ({
    value: ministry.id,
    label: ministry.ministry_name,
  }))
  const ministryName =
    ministries.find((ministry) => ministry.id === ministryId)?.ministry_name ??
    null

  // v2's field rules: who can see it and the time decide who can volunteer,
  // so changing them clears the picks.
  const clearVolunteers = () =>
    setValue("volunteers", [], { shouldDirty: true })

  // Staging's quick access: a saved event fills the name, who can see it,
  // its time and its category, with the same side effects as the switches.
  const applyQuickEvent = (event: QuickAccessEvent) => {
    const options = { shouldDirty: true, shouldValidate: true }
    setValue("name", event.event_name.slice(0, NAME_MAX), options)

    const nextVisibility = event.event_visibility.toLowerCase()
    if (
      (nextVisibility === "public" || nextVisibility === "private") &&
      nextVisibility !== visibility
    ) {
      setValue("visibility", nextVisibility, options)
      if (nextVisibility === "public") setValue("ministry_id", "", options)
      clearVolunteers()
    }

    if (event.event_time) {
      setValue("has_time", true, options)
      setValue("time", event.event_time.slice(0, 5), options)
    }

    if (categoryItems.some((item) => item.value === event.event_category)) {
      setValue("category", event.event_category, options)
    }
  }

  const recurrenceErrors = (() => {
    const errors = formState.errors.recurrence
    if (!errors) return undefined
    const pick = (key: keyof RecurrenceValue) =>
      (errors as Record<string, { message?: string } | undefined>)[key]?.message
    return {
      root: errors.message,
      weekday: pick("weekday"),
      end_date: pick("end_date"),
      occurrence_count: pick("occurrence_count"),
    }
  })()

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit((submitted) => onSubmit(submitted, image))}
      className="flex min-h-full flex-col bg-brand-surface/60"
    >
      <div className="mx-auto grid w-full max-w-6xl flex-1 items-start gap-6 px-4 py-6 md:px-8 md:py-8 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-5">
          {notice}

          <FormSection
            icon="mingcute:pic-line"
            title="Event Banner"
            description="Shown at the top of the event and in notifications."
          >
            <EventBannerField
              value={image}
              onChange={setImage}
              savedPath={savedImagePath}
              disabled={isPending}
            />
          </FormSection>

          <FormSection
            icon="mingcute:document-2-line"
            title="Event Details"
            description="What the event is called and what people should know."
          >
            <div className="flex flex-col gap-5">
              <Controller
                name="name"
                control={control}
                render={({ field, fieldState }) => (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-baseline justify-between gap-3">
                      <FieldLabel htmlFor="event-name">Event Name</FieldLabel>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {field.value.length}/{NAME_MAX}
                      </span>
                    </div>
                    {isSeries ? (
                      <Input
                        {...field}
                        id="event-name"
                        maxLength={NAME_MAX}
                        placeholder="Enter event name"
                        className={FIELD_INPUT}
                        aria-invalid={fieldState.invalid}
                        disabled={isPending}
                      />
                    ) : (
                      <QuickAccessInput
                        {...field}
                        id="event-name"
                        maxLength={NAME_MAX}
                        placeholder="Enter event name"
                        aria-invalid={fieldState.invalid}
                        disabled={isPending}
                        onPick={applyQuickEvent}
                      />
                    )}
                    {fieldState.error && (
                      <FieldError>{fieldState.error.message}</FieldError>
                    )}
                  </div>
                )}
              />

              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <div className="flex flex-col gap-2">
                    <FieldLabel htmlFor="event-description">
                      Description <Optional />
                    </FieldLabel>
                    <Textarea
                      {...field}
                      id="event-description"
                      rows={4}
                      placeholder="Write something ..."
                      className={FIELD_TEXTAREA}
                      disabled={isPending}
                    />
                  </div>
                )}
              />
            </div>
          </FormSection>

          <FormSection
            icon="mingcute:settings-3-line"
            title="Event Preferences"
            description="Who can see the event and how it's run."
            flush
          >
            <ul className="divide-y divide-brand-outline">
              <Controller
                name="visibility"
                control={control}
                render={({ field }) => (
                  <SettingRow
                    id="event-public"
                    title="Public"
                    description={
                      field.value === "public"
                        ? "Everyone in the parish can see this event."
                        : "Only the chosen ministry's coordinators and members can see it."
                    }
                    control={
                      <Switch
                        id="event-public"
                        checked={field.value === "public"}
                        disabled={isPending}
                        onCheckedChange={(checked) => {
                          field.onChange(checked ? "public" : "private")
                          if (checked) {
                            setValue("ministry_id", "", { shouldDirty: true })
                          }
                          clearVolunteers()
                        }}
                      />
                    }
                  />
                )}
              />

              {visibility === "private" && (
                <Controller
                  name="ministry_id"
                  control={control}
                  render={({ field, fieldState }) => (
                    <SettingRow
                      id="event-ministry"
                      title="Choose Ministry"
                      description="The ministry this private event belongs to."
                      error={
                        !ministriesPending && ministryItems.length === 0
                          ? "You don't coordinate any ministries yet."
                          : fieldState.error?.message
                      }
                      wideControl
                      control={
                        <OptionSelect
                          id="event-ministry"
                          items={ministryItems}
                          value={field.value}
                          placeholder="Choose Ministry"
                          invalid={fieldState.invalid}
                          disabled={
                            isPending ||
                            ministriesPending ||
                            ministryItems.length === 0
                          }
                          onChange={(value) => {
                            field.onChange(value)
                            clearVolunteers()
                          }}
                        />
                      }
                    />
                  )}
                />
              )}

              <Controller
                name="category"
                control={control}
                render={({ field, fieldState }) => (
                  <SettingRow
                    id="event-category"
                    title="Choose Category"
                    description="Helps people find the kind of event they're after."
                    error={
                      categories.isSuccess && categoryItems.length === 0
                        ? "No categories available. Add them in the Configuration Center."
                        : fieldState.error?.message
                    }
                    wideControl
                    control={
                      <OptionSelect
                        id="event-category"
                        items={categoryItems}
                        value={field.value}
                        placeholder="Choose Category"
                        invalid={fieldState.invalid}
                        disabled={isPending || categories.isPending}
                        onChange={field.onChange}
                      />
                    }
                  />
                )}
              />

              <Controller
                name="has_time"
                control={control}
                render={({ field }) => (
                  <SettingRow
                    id="event-has-time"
                    title="Requires time and volunteer"
                    description="Sets a start time, so attendance can be taken and volunteers assigned."
                    control={
                      <Switch
                        id="event-has-time"
                        checked={field.value}
                        disabled={isPending}
                        onCheckedChange={(checked) => {
                          field.onChange(checked)
                          if (!checked) {
                            setValue("time", "", { shouldDirty: true })
                            clearVolunteers()
                          }
                        }}
                      />
                    }
                  />
                )}
              />
            </ul>
          </FormSection>

          <FormSection
            icon="mingcute:calendar-2-line"
            title={
              showRepeat && values.recurrence
                ? "Start Date & Time"
                : "Event Date & Time"
            }
            description={
              showRepeat
                ? "When the event happens, and whether it repeats."
                : "When the event happens."
            }
          >
            <div className="flex flex-col gap-5">
              <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_12rem]">
                <Controller
                  name="date"
                  control={control}
                  render={({ field, fieldState }) => (
                    <div className="flex flex-col gap-2">
                      <FieldLabel htmlFor="event-date">
                        {showRepeat && values.recurrence
                          ? "Start Date"
                          : "Event Date"}
                      </FieldLabel>
                      <DateField
                        id="event-date"
                        value={field.value}
                        onChange={field.onChange}
                        min={mode.kind === "create" ? londonToday() : undefined}
                        disabled={isPending || lockDate}
                        invalid={fieldState.invalid}
                        placeholder="Select Date"
                        className={FIELD_INPUT}
                      />
                      {lockDate ? (
                        <p className="text-xs text-muted-foreground">
                          A series keeps its start date.
                        </p>
                      ) : (
                        fieldState.error && (
                          <FieldError>{fieldState.error.message}</FieldError>
                        )
                      )}
                    </div>
                  )}
                />

                <Controller
                  name="time"
                  control={control}
                  render={({ field, fieldState }) => (
                    <div className="flex flex-col gap-2">
                      <FieldLabel htmlFor="event-time">Event Time</FieldLabel>
                      <Input
                        {...field}
                        id="event-time"
                        type="time"
                        className={FIELD_INPUT}
                        aria-invalid={fieldState.invalid}
                        disabled={isPending || !hasTime}
                      />
                      {!hasTime ? (
                        <p className="text-xs text-muted-foreground">
                          Turn on "Requires time and volunteer" to set a time.
                        </p>
                      ) : (
                        fieldState.error && (
                          <FieldError>{fieldState.error.message}</FieldError>
                        )
                      )}
                    </div>
                  )}
                />
              </div>

              {showRepeat && (
                <Controller
                  name="recurrence"
                  control={control}
                  render={({ field }) => (
                    <RepeatField
                      value={field.value}
                      onChange={(value) => {
                        field.onChange(value)
                        if (value) clearVolunteers()
                      }}
                      startDate={values.date}
                      required={isSeries}
                      disabled={isPending}
                      errors={recurrenceErrors}
                    />
                  )}
                />
              )}
            </div>
          </FormSection>

          {!isSeries && hasTime && (
            <FormSection
              icon="mingcute:hand-heart-line"
              title={
                <>
                  Volunteers <Optional />
                </>
              }
              description="People who help run the event. They can take attendance."
            >
              {showVolunteers ? (
                <Controller
                  name="volunteers"
                  control={control}
                  render={({ field }) => (
                    <SelectedPeople
                      people={people}
                      isLoading={candidates.isPending}
                      isError={candidates.isError}
                      selectedIds={field.value}
                      onChange={field.onChange}
                      currentUserId={user?.id}
                      addLabel="Assign Volunteers"
                      emptyHint={
                        visibility === "private" && !ministryId
                          ? "Choose the ministry first."
                          : "No volunteers assigned yet."
                      }
                      pickerEmptyText="No volunteer candidates found."
                      disabled={
                        isPending || (visibility === "private" && !ministryId)
                      }
                    />
                  )}
                />
              ) : (
                <p className="rounded-xl border border-dashed border-brand-outline px-4 py-3 text-sm text-muted-foreground">
                  Recurring events start without volunteers. Assign them to each
                  event afterwards from its Edit page.
                </p>
              )}
            </FormSection>
          )}
        </div>

        <aside className="hidden lg:sticky lg:top-8 lg:block">
          <EventFormPreview
            banner={image}
            name={values.name}
            category={values.category}
            ministryName={visibility === "private" ? ministryName : null}
            isPublic={visibility === "public"}
            date={values.date}
            time={hasTime && values.time ? values.time : null}
            recurrence={showRepeat ? values.recurrence : null}
            volunteerCount={showVolunteers ? values.volunteers.length : 0}
          />
        </aside>
      </div>

      <footer className="sticky bottom-0 z-10 border-t border-brand-outline bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-end gap-3 px-4 py-3 md:px-8">
          {Object.keys(formState.errors).length > 0 && (
            <p className="mr-auto hidden text-sm text-destructive sm:block">
              Check the highlighted fields.
            </p>
          )}
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isPending} className="min-w-36">
            {isPending && <Spinner />}
            {isPending ? pendingLabel : submitLabel}
          </Button>
        </div>
      </footer>
    </form>
  )
}

/** A note above the sections, e.g. that a series edit only touches what's ahead. */
export function FormNotice({
  icon,
  children,
}: {
  icon: string
  children: ReactNode
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-brand-outline bg-white px-5 py-4 text-sm text-primary shadow-card">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-tint">
        <Icon icon={icon} className="size-[18px]" />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5 pt-0.5">{children}</div>
    </div>
  )
}

function Optional() {
  return <span className="font-normal text-muted-foreground">(Optional)</span>
}

/** A titled card holding one group of fields. */
function FormSection({
  icon,
  title,
  description,
  flush,
  children,
}: {
  icon: string
  title: ReactNode
  description: string
  /** The body runs edge to edge (a list of rows). */
  flush?: boolean
  children: ReactNode
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-brand-outline bg-white shadow-card">
      <header className="flex items-start gap-3 border-b border-brand-outline px-5 py-4 md:px-6">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-tint text-primary">
          <Icon icon={icon} className="size-[18px]" />
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="text-base font-semibold text-primary">{title}</h2>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </header>
      <div className={cn(!flush && "p-5 md:p-6")}>{children}</div>
    </section>
  )
}

/** One preference: what it is on the left, its control on the right. */
function SettingRow({
  id,
  title,
  description,
  control,
  error,
  wideControl,
}: {
  id: string
  title: string
  description: string
  control: ReactNode
  error?: string
  /** A select rather than a switch: stacks under the text on small screens. */
  wideControl?: boolean
}) {
  return (
    <li
      className={cn(
        "flex gap-x-6 gap-y-3 px-5 py-4 md:px-6",
        wideControl
          ? "flex-col sm:flex-row sm:items-center"
          : "flex-row items-center"
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <label htmlFor={id} className="text-sm font-medium text-primary">
          {title}
        </label>
        <p className="text-xs text-muted-foreground">{description}</p>
        {error && <FieldError className="pt-1 text-xs">{error}</FieldError>}
      </div>
      <div className={cn("shrink-0", wideControl && "sm:w-60")}>{control}</div>
    </li>
  )
}

function OptionSelect({
  id,
  items,
  value,
  placeholder,
  invalid,
  disabled,
  onChange,
}: {
  id: string
  items: { value: string; label: string }[]
  value: string
  placeholder: string
  invalid?: boolean
  disabled?: boolean
  onChange: (value: string) => void
}) {
  return (
    <Select
      items={items}
      value={value || null}
      disabled={disabled}
      onValueChange={(next) => onChange(next ?? "")}
    >
      <SelectTrigger id={id} className={FIELD_SELECT} aria-invalid={invalid}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
