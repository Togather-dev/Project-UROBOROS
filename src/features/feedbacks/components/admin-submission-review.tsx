import { useEffect } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Icon } from "@iconify/react"
import { Controller, useForm, useWatch } from "react-hook-form"

import { UserAvatar } from "@/components/common/UserAvatar"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { SubmissionContent } from "@/features/feedbacks/components/submission-detail"
import {
  useSubmissionSubmitter,
  useUpdateSubmission,
} from "@/features/feedbacks/hooks/use-admin-submissions"
import {
  adminResponseSchema,
  SUBMISSION_LIMITS,
  type AdminResponseInput,
} from "@/features/feedbacks/schemas/submission.schema"
import type {
  Submission,
  SubmissionStatus,
} from "@/features/feedbacks/types/submission.types"
import {
  GUEST_NOTICE,
  STATUSES_BY_KIND,
  statusLabel,
  statusVariant,
  type PillVariant,
} from "@/features/feedbacks/utils/submissions"
import { fullName } from "@/lib/format"
import { cn } from "@/lib/utils"

const DOT: Record<PillVariant, string> = {
  new: "bg-amber-500",
  review: "bg-sky-500",
  done: "bg-emerald-500",
  declined: "bg-destructive",
  closed: "bg-muted-foreground",
}

interface AdminSubmissionReviewProps {
  submission: Submission
  /** Reports unsaved edits, so the page can ask before switching away. */
  onDirtyChange: (dirty: boolean) => void
}

/**
 * Inbox › one submission: who sent it and what, read-only, then the one
 * editable pair, status and reply, saved together.
 */
export function AdminSubmissionReview({
  submission,
  onDirtyChange,
}: AdminSubmissionReviewProps) {
  const update = useUpdateSubmission()
  const isGuest = !submission.userId

  const form = useForm<AdminResponseInput>({
    resolver: zodResolver(adminResponseSchema),
    defaultValues: {
      status: submission.status,
      response: submission.adminResponse ?? "",
    },
  })
  const status = useWatch({ control: form.control, name: "status" })
  const response = useWatch({ control: form.control, name: "response" })
  const { isDirty } = form.formState

  useEffect(() => {
    onDirtyChange(isDirty)
  }, [isDirty, onDirtyChange])
  // Leaving by the browser's Back button unmounts this without a prompt.
  useEffect(() => () => onDirtyChange(false), [onDirtyChange])

  // Saved values become the new baseline, so the form reads clean again.
  const onSubmit = (values: AdminResponseInput) =>
    update.mutate(
      {
        kind: submission.kind,
        id: submission.id,
        status: values.status as SubmissionStatus,
        adminResponse: values.response,
      },
      {
        onSuccess: () =>
          form.reset({
            status: values.status,
            response: values.response.trim(),
          }),
      }
    )

  return (
    <>
      <SubmitterCard submission={submission} />
      <SubmissionContent submission={submission} audience="admin" />

      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-5 rounded-2xl border border-brand-outline bg-white p-4 shadow-card md:p-5"
      >
        <h3 className="text-lg font-semibold text-primary">Your response</h3>

        <Controller
          name="status"
          control={form.control}
          render={({ field }) => (
            <Field>
              <FieldLabel id="status-label">Status</FieldLabel>
              <div
                role="radiogroup"
                aria-labelledby="status-label"
                className="flex flex-wrap gap-2"
              >
                {STATUSES_BY_KIND[submission.kind].map((option) => {
                  const checked = field.value === option
                  return (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={checked}
                      disabled={update.isPending}
                      onClick={() => field.onChange(option)}
                      className={cn(
                        "inline-flex h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50",
                        checked
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-brand-outline bg-white text-primary hover:bg-brand-surface"
                      )}
                    >
                      <span
                        className={cn(
                          "size-2 rounded-full",
                          checked ? "bg-white" : DOT[statusVariant(option)]
                        )}
                      />
                      {statusLabel(option, "admin")}
                    </button>
                  )
                })}
              </div>
            </Field>
          )}
        />

        {isGuest && (
          <p className="flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200">
            <Icon
              icon="mingcute:warning-line"
              className="mt-0.5 size-4 shrink-0"
            />
            {GUEST_NOTICE}
          </p>
        )}

        <Controller
          name="response"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="submission-reply">
                Reply
                {status !== "declined" && (
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                )}
              </FieldLabel>
              <Textarea
                {...field}
                id="submission-reply"
                placeholder={
                  status === "declined"
                    ? "Explain why this can't be done"
                    : "Write a reply"
                }
                maxLength={SUBMISSION_LIMITS.responseMax}
                aria-invalid={fieldState.invalid}
                disabled={update.isPending}
                className="min-h-32 resize-y text-base md:text-sm"
              />
              <div className="flex items-start gap-3">
                <FieldError errors={[fieldState.error]} className="flex-1" />
                <span className="ml-auto shrink-0 text-xs text-muted-foreground tabular-nums">
                  {response.length} / {SUBMISSION_LIMITS.responseMax}
                </span>
              </div>
            </Field>
          )}
        />

        <div className="flex flex-wrap items-center justify-end gap-3">
          {isDirty && (
            <Button
              type="button"
              variant="outline"
              disabled={update.isPending}
              onClick={() => form.reset()}
            >
              Discard changes
            </Button>
          )}
          <Button type="submit" disabled={!isDirty || update.isPending}>
            {update.isPending && <Spinner />}
            Save
          </Button>
        </div>
      </form>
    </>
  )
}

/**
 * The account behind the submission, or, for a guest, whatever contact
 * details they left. Never looks an account up by the guest's email.
 */
function SubmitterCard({ submission }: { submission: Submission }) {
  const { kind, id, userId } = submission
  const { data: submitter, isLoading } = useSubmissionSubmitter(
    kind,
    id,
    Boolean(userId)
  )

  if (userId) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-brand-outline bg-white p-4 shadow-card">
        {isLoading ? (
          <>
            <Skeleton className="size-10 rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-56" />
            </div>
          </>
        ) : (
          <>
            <UserAvatar person={submitter} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-primary">
                {fullName(submitter, "Member")}
              </p>
              {submitter?.email && (
                <a
                  href={`mailto:${submitter.email}`}
                  className="block truncate text-sm text-muted-foreground hover:underline"
                >
                  {submitter.email}
                </a>
              )}
            </div>
          </>
        )}
      </div>
    )
  }

  const contact = [submission.contactName, submission.contactEmail].filter(
    (line): line is string => Boolean(line?.trim())
  )

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-brand-outline bg-white p-4 shadow-card">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-tint text-primary">
        <Icon icon="mingcute:user-question-line" className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-medium text-primary">Guest</p>
        {contact.length > 0 ? (
          contact.map((line) => (
            <p key={line} className="truncate text-sm text-muted-foreground">
              {line}
            </p>
          ))
        ) : (
          <p className="text-sm text-muted-foreground">
            No contact details left.
          </p>
        )}
      </div>
    </div>
  )
}
