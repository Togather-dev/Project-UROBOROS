import { useMemo, useState } from "react"
import { Icon } from "@iconify/react"
import { useNavigate, useParams } from "react-router-dom"

import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import PageLayout from "@/components/layout/page-layout"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import { toast } from "@/components/ui/toast"
import { EventForm, FormNotice } from "@/features/events/components/event-form"
import {
  EventFormSkeleton,
  EventPageNotice,
} from "@/features/events/components/event-page-notice"
import {
  useEventSeries,
  useSeriesPreview,
  useUpdateEventSeries,
} from "@/features/events/hooks/use-events"
import type { EventFormValues } from "@/features/events/schemas/event.schema"
import type {
  EventSeries,
  SeriesPreviewRow,
  SeriesUpdateInput,
} from "@/features/events/types/event.types"
import {
  formatEventTime,
  formatShortDate,
  londonToday,
} from "@/features/events/utils/event-dates"
import {
  buildSeriesChanges,
  isSameRecurrence,
  recurrenceFromSeries,
  SERIES_ACTION_LABELS,
  seriesToFormValues,
  summarizeSeriesPreview,
  toRecurrenceJson,
} from "@/features/events/utils/event.utils"
import { eventPaths } from "@/features/events/utils/event-paths"
import type { ImageSelection } from "@/features/ministries/types/ministry.types"
import { useLeaveGuard } from "@/hooks/use-leave-guard"
import { getErrorMessage } from "@/lib/errors"
import { cn } from "@/lib/utils"

/** Stands in for a new banner in the preview; it's uploaded on apply. */
const PENDING_UPLOAD_PATH = "event_images/pending-upload"

/** `/events/series/:seriesId/edit`: edit the series, then review the changes. */
export default function SeriesEditPage() {
  const { seriesId } = useParams()
  const series = useEventSeries(seriesId)

  return (
    <PageLayout
      title="Edit Series"
      description="Change every upcoming event in this series"
      back={{ to: eventPaths.list, label: "Back to events" }}
      contentClassName="p-0 md:p-0"
    >
      {series.isPending ? (
        <EventFormSkeleton />
      ) : series.isError || !series.data ? (
        <EventPageNotice
          icon="mingcute:repeat-line"
          title="You can't edit this series"
          description="It may have been deleted, or only its organiser and people who manage all events can change it."
        />
      ) : (
        <SeriesEditor series={series.data} />
      )}
    </PageLayout>
  )
}

type Draft = {
  values: EventFormValues
  image: ImageSelection
  input: SeriesUpdateInput
}

function SeriesEditor({ series }: { series: EventSeries }) {
  const navigate = useNavigate()
  const apply = useUpdateEventSeries()
  const [draft, setDraft] = useState<Draft | null>(null)
  const [step, setStep] = useState<"edit" | "review">("edit")
  const [formDirty, setFormDirty] = useState(false)
  const guard = useLeaveGuard(
    (formDirty || draft !== null) && !apply.isPending,
    {
      title: "Discard changes?",
      description: "Your changes won't be saved.",
      confirmText: "Discard",
    }
  )
  const defaults = useMemo(() => seriesToFormValues(series), [series])

  const review = (values: EventFormValues, image: ImageSelection) => {
    const imagePath =
      image.kind === "upload" ? PENDING_UPLOAD_PATH : (image.path ?? "")
    const changes = buildSeriesChanges(values, series, imagePath)
    const rule = values.recurrence!
    const recurrence = isSameRecurrence(rule, recurrenceFromSeries(series))
      ? null
      : toRecurrenceJson(rule)

    if (Object.keys(changes).length === 0 && !recurrence) {
      toast.add({ title: "Nothing has changed", type: "info" })
      return
    }
    setDraft({
      values,
      image,
      input: {
        seriesId: series.id,
        changes,
        recurrence,
        overwriteCustomized: draft?.input.overwriteCustomized ?? false,
      },
    })
    setStep("review")
  }

  if (step === "review" && draft) {
    return (
      <SeriesReview
        draft={draft}
        isApplying={apply.isPending}
        onOverwriteChange={(overwriteCustomized) =>
          setDraft({ ...draft, input: { ...draft.input, overwriteCustomized } })
        }
        onBack={() => setStep("edit")}
        onApply={() =>
          apply.mutate(
            {
              ...draft.input,
              upload:
                draft.image.kind === "upload" ? draft.image.file : undefined,
            },
            {
              onSuccess: () => {
                guard.allowLeave()
                navigate(`/events?month=${londonToday().slice(0, 7)}`)
              },
            }
          )
        }
      />
    )
  }

  return (
    <>
      <EventForm
        // Coming back from the review starts from what was entered.
        key={draft ? "draft" : "saved"}
        mode={{ kind: "series" }}
        defaultValues={draft?.values ?? defaults}
        savedImagePath={series.image_url}
        initialImage={draft?.image}
        lockDate
        allowRepeat
        notice={
          <FormNotice icon="mingcute:information-line">
            <p className="font-semibold">
              Changes will apply only to upcoming events
            </p>
            <p className="text-muted-foreground">
              Past events will remain unchanged. You'll review every change
              before it's saved.
            </p>
          </FormNotice>
        }
        submitLabel="Review Changes"
        pendingLabel="Reviewing…"
        isPending={false}
        onCancel={() => navigate(eventPaths.list)}
        onDirtyChange={setFormDirty}
        onSubmit={review}
      />
      <ConfirmDialog {...guard.confirmProps} />
    </>
  )
}

function SeriesReview({
  draft,
  isApplying,
  onOverwriteChange,
  onBack,
  onApply,
}: {
  draft: Draft
  isApplying: boolean
  onOverwriteChange: (value: boolean) => void
  onBack: () => void
  onApply: () => void
}) {
  const preview = useSeriesPreview(draft.input)
  const rows = preview.data ?? []
  const summary = summarizeSeriesPreview(rows)
  const toChange =
    summary.updated + summary.moved + summary.created + summary.removed
  const blocked = summary.blocked > 0

  return (
    <div className="flex min-h-full flex-col">
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-5 px-4 py-6 md:px-8">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold text-primary">Review changes</h2>
          <p className="text-sm text-muted-foreground">
            Nothing is saved until you apply the changes.
          </p>
        </div>

        {preview.isPending ? (
          <div className="flex flex-col gap-3" aria-busy="true">
            <Skeleton className="h-20 w-full rounded-xl" />
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-12 w-full rounded-lg" />
            ))}
          </div>
        ) : preview.isError ? (
          <p className="rounded-xl bg-destructive/5 px-4 py-6 text-center text-sm text-destructive">
            {getErrorMessage(preview.error)}
          </p>
        ) : (
          <>
            <div className="flex flex-col gap-1 rounded-xl bg-brand-surface px-4 py-3 text-sm text-primary">
              <p className="font-semibold">
                {toChange === 0
                  ? "No upcoming events will change."
                  : `${toChange} upcoming ${toChange === 1 ? "event" : "events"} will change`}
                {summary.earliest &&
                  summary.latest &&
                  `, ${formatShortDate(summary.earliest)} to ${formatShortDate(summary.latest)}`}
                {toChange > 0 && "."}
              </p>
              <p className="text-muted-foreground">
                {[
                  summary.updated && `${summary.updated} updated`,
                  summary.moved && `${summary.moved} moved`,
                  summary.created && `${summary.created} new`,
                  summary.removed && `${summary.removed} removed`,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>
            </div>

            {blocked && (
              <Notice tone="danger">
                {summary.blocked}{" "}
                {summary.blocked === 1 ? "event needs" : "events need"} review:
                they can't be moved or removed automatically. Change them one by
                one, then come back.
              </Notice>
            )}
            {summary.withRecords > 0 && (
              <Notice tone="warning">
                {summary.withRecords}{" "}
                {summary.withRecords === 1
                  ? "event already has"
                  : "events already have"}{" "}
                registrations, volunteers or attendance. They stay attached, and
                those people aren't told about the change.
              </Notice>
            )}
            {summary.skipped > 0 && (
              <Notice tone="warning">
                {summary.skipped} skipped: the new time has already passed
                today.
              </Notice>
            )}
            {summary.customized > 0 && (
              <label className="flex items-start gap-3 rounded-xl border border-brand-outline p-4">
                <Switch
                  checked={draft.input.overwriteCustomized}
                  onCheckedChange={onOverwriteChange}
                  disabled={isApplying}
                  className="mt-0.5"
                />
                <span className="flex flex-col gap-0.5 text-sm">
                  <span className="font-medium text-primary">
                    Also overwrite customized events
                  </span>
                  <span className="text-muted-foreground">
                    {summary.customized}{" "}
                    {summary.customized === 1 ? "event was" : "events were"}{" "}
                    changed separately. Leave this off to keep those changes.
                  </span>
                </span>
              </label>
            )}

            <ul className="flex flex-col divide-y divide-brand-outline overflow-hidden rounded-xl border border-brand-outline">
              {rows.map((row) => (
                <PreviewRow key={`${row.event_id}-${row.new_date}`} row={row} />
              ))}
            </ul>
          </>
        )}
      </div>

      <footer className="sticky bottom-0 z-10 border-t border-brand-outline bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-2xl justify-end gap-3 px-4 py-3 md:px-8">
          <Button variant="outline" disabled={isApplying} onClick={onBack}>
            Back to editing
          </Button>
          <Button
            disabled={isApplying || !preview.data || blocked || toChange === 0}
            onClick={onApply}
          >
            {isApplying && <Spinner />}
            Apply changes
          </Button>
        </div>
      </footer>
    </div>
  )
}

function PreviewRow({ row }: { row: SeriesPreviewRow }) {
  const date = row.new_date ?? row.event_date
  const time = formatEventTime(row.new_time ?? row.event_time)
  const moved = row.action === "move" && row.event_date !== row.new_date
  const label = SERIES_ACTION_LABELS[row.action] ?? row.action
  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-sm font-medium text-primary">
          {date ? formatShortDate(date) : "No date"}
          {time && `, ${time}`}
        </span>
        {(moved || row.reason) && (
          <span className="text-xs text-muted-foreground">
            {moved && row.event_date
              ? `From ${formatShortDate(row.event_date)}`
              : row.reason}
          </span>
        )}
      </span>
      <Badge
        variant={
          row.action === "blocked" || row.action === "remove"
            ? "destructive"
            : "secondary"
        }
        className={cn(row.action === "unchanged" && "opacity-60")}
      >
        {label}
      </Badge>
    </li>
  )
}

function Notice({
  tone,
  children,
}: {
  tone: "warning" | "danger"
  children: React.ReactNode
}) {
  return (
    <p
      className={cn(
        "flex items-start gap-3 rounded-xl px-4 py-3 text-sm",
        tone === "danger"
          ? "bg-destructive/5 text-destructive"
          : "bg-amber-50 text-amber-900"
      )}
    >
      <Icon icon="mingcute:warning-line" className="mt-0.5 size-5 shrink-0" />
      <span>{children}</span>
    </p>
  )
}
