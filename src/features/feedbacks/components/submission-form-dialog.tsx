import { useEffect, useState, type ReactNode } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  Controller,
  useForm,
  type Control,
  type FieldValues,
  type Path,
} from "react-hook-form"

import { ConfirmDialog } from "@/components/common/ConfirmDialog"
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
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { AttachmentPicker } from "@/features/feedbacks/components/attachment-picker"
import {
  useSubmitFeatureRequest,
  useSubmitFeedback,
} from "@/features/feedbacks/hooks/use-submissions"
import {
  featureRequestSchema,
  feedbackSchema,
  SUBMISSION_LIMITS,
  type FeatureRequestInput,
  type FeedbackInput,
} from "@/features/feedbacks/schemas/submission.schema"
import type {
  SubmissionKind,
  SubmissionMedia,
} from "@/features/feedbacks/types/submission.types"
import { attachmentProblem } from "@/features/feedbacks/utils/attachments"
import { useDiscardGuard } from "@/features/ministries/hooks/use-discard-guard"
import { cn } from "@/lib/utils"

const FORM_ID = "submission-form"

const COPY: Record<
  SubmissionKind,
  { title: string; description: string; submit: string }
> = {
  feedback: {
    title: "Send Feedback",
    description: "Report a problem or share how the app feels to use.",
    submit: "Send Feedback",
  },
  feature_request: {
    title: "Request a Feature",
    description: "Suggest something new and tell us why it would help.",
    submit: "Send Request",
  },
}

interface SubmissionFormDialogProps {
  kind: SubmissionKind
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Send Feedback / Request a Feature, from Profile › Help & Support. */
export function SubmissionFormDialog({
  kind,
  open,
  onOpenChange,
}: SubmissionFormDialogProps) {
  const guard = useDiscardGuard(onOpenChange)
  const copy = COPY[kind]

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={guard.onOpenChange}
        disablePointerDismissal
      >
        <DialogContent className="max-h-[90dvh] grid-rows-[auto_minmax(0,1fr)_auto] gap-0 p-0 text-primary sm:max-w-xl">
          <DialogHeader className="gap-0.5 border-b px-6 py-5">
            <DialogTitle className="text-xl font-bold text-primary">
              {copy.title}
            </DialogTitle>
            <DialogDescription>{copy.description}</DialogDescription>
          </DialogHeader>
          {open &&
            (kind === "feedback" ? (
              <FeedbackForm
                submitLabel={copy.submit}
                onDone={guard.close}
                onDirtyChange={guard.setDirty}
              />
            ) : (
              <FeatureRequestForm
                submitLabel={copy.submit}
                onDone={guard.close}
                onDirtyChange={guard.setDirty}
              />
            ))}
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        {...guard.confirmProps}
        title={kind === "feedback" ? "Discard feedback?" : "Discard request?"}
        description="What you've written won't be saved."
        cancelText="Keep writing"
      />
    </>
  )
}

type FormProps = {
  submitLabel: string
  onDone: () => void
  onDirtyChange: (dirty: boolean) => void
}

const NO_MEDIA: SubmissionMedia = { kind: "image", files: [] }

/** Attached files count as unsaved work even though they aren't form fields. */
function useMedia(isDirty: boolean, onDirtyChange: (dirty: boolean) => void) {
  const [media, setMedia] = useState<SubmissionMedia>(NO_MEDIA)
  const hasMedia = media.files.length > 0

  useEffect(() => {
    onDirtyChange(isDirty || hasMedia)
  }, [isDirty, hasMedia, onDirtyChange])

  return { media, setMedia, hasMedia, problem: attachmentProblem(media) }
}

function FeedbackForm({ submitLabel, onDone, onDirtyChange }: FormProps) {
  const submit = useSubmitFeedback()
  const form = useForm<FeedbackInput>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: { subject: "", description: "" },
  })
  const { media, setMedia, hasMedia, problem } = useMedia(
    form.formState.isDirty,
    onDirtyChange
  )

  return (
    <FormShell
      onSubmit={form.handleSubmit((values) => {
        if (problem) return
        submit.mutate({ ...values, media }, { onSuccess: onDone })
      })}
      footer={
        <SubmitFooter
          label={submitLabel}
          isPending={submit.isPending}
          uploading={hasMedia}
        />
      }
    >
      <CountedField
        control={form.control}
        name="subject"
        label="Subject"
        placeholder="A short summary"
        max={SUBMISSION_LIMITS.titleMax}
        disabled={submit.isPending}
      />
      <CountedField
        control={form.control}
        name="description"
        label="Description"
        optional
        multiline
        placeholder="What happened, or what would you change?"
        max={SUBMISSION_LIMITS.descriptionMax}
        disabled={submit.isPending}
      />
      <Field>
        <FieldLabel>
          Attachments{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </FieldLabel>
        <AttachmentPicker
          value={media}
          onChange={setMedia}
          disabled={submit.isPending}
        />
      </Field>
    </FormShell>
  )
}

function FeatureRequestForm({ submitLabel, onDone, onDirtyChange }: FormProps) {
  const submit = useSubmitFeatureRequest()
  const form = useForm<FeatureRequestInput>({
    resolver: zodResolver(featureRequestSchema),
    defaultValues: { title: "", description: "", reason: "" },
  })
  const { media, setMedia, hasMedia, problem } = useMedia(
    form.formState.isDirty,
    onDirtyChange
  )

  return (
    <FormShell
      onSubmit={form.handleSubmit((values) => {
        if (problem) return
        submit.mutate({ ...values, media }, { onSuccess: onDone })
      })}
      footer={
        <SubmitFooter
          label={submitLabel}
          isPending={submit.isPending}
          uploading={hasMedia}
        />
      }
    >
      <CountedField
        control={form.control}
        name="title"
        label="Title"
        placeholder="What would you like to see?"
        max={SUBMISSION_LIMITS.titleMax}
        disabled={submit.isPending}
      />
      <CountedField
        control={form.control}
        name="description"
        label="Description"
        multiline
        placeholder="Describe the feature and how you'd use it"
        max={SUBMISSION_LIMITS.descriptionMax}
        disabled={submit.isPending}
      />
      <CountedField
        control={form.control}
        name="reason"
        label="Why would this help?"
        optional
        multiline
        placeholder="Who benefits, and how?"
        max={SUBMISSION_LIMITS.reasonMax}
        disabled={submit.isPending}
      />
      <Field>
        <FieldLabel>
          Attachments{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </FieldLabel>
        <AttachmentPicker
          value={media}
          onChange={setMedia}
          disabled={submit.isPending}
        />
      </Field>
    </FormShell>
  )
}

function FormShell({
  onSubmit,
  footer,
  children,
}: {
  onSubmit: () => void
  footer: ReactNode
  children: ReactNode
}) {
  return (
    <>
      <form
        id={FORM_ID}
        className="flex min-h-0 flex-col gap-5 overflow-y-auto px-6 py-5"
        onSubmit={(event) => {
          event.preventDefault()
          onSubmit()
        }}
        noValidate
      >
        {children}
      </form>
      {footer}
    </>
  )
}

function SubmitFooter({
  label,
  isPending,
  uploading,
}: {
  label: string
  isPending: boolean
  uploading: boolean
}) {
  return (
    <DialogFooter className="m-0 flex-row gap-3 rounded-none border-t bg-transparent px-6 py-4">
      <DialogClose
        render={
          <Button variant="outline" disabled={isPending}>
            Cancel
          </Button>
        }
      />
      <Button type="submit" form={FORM_ID} disabled={isPending}>
        {isPending && <Spinner />}
        {isPending ? (uploading ? "Uploading…" : "Sending…") : label}
      </Button>
    </DialogFooter>
  )
}

interface CountedFieldProps<T extends FieldValues> {
  control: Control<T>
  name: Path<T>
  label: string
  placeholder: string
  max: number
  optional?: boolean
  multiline?: boolean
  disabled?: boolean
}

/** A text field or textarea with a live "12 / 120" counter under it. */
export function CountedField<T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  max,
  optional,
  multiline,
  disabled,
}: CountedFieldProps<T>) {
  const id = `submission-${name}`

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const length = String(field.value ?? "").length

        return (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={id}>
              {label}
              {optional && (
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              )}
            </FieldLabel>
            {multiline ? (
              <Textarea
                {...field}
                id={id}
                placeholder={placeholder}
                maxLength={max}
                aria-invalid={fieldState.invalid}
                disabled={disabled}
                className="min-h-28 resize-y text-base md:text-sm"
              />
            ) : (
              <Input
                {...field}
                id={id}
                placeholder={placeholder}
                maxLength={max}
                aria-invalid={fieldState.invalid}
                disabled={disabled}
              />
            )}
            <div className="flex items-start gap-3">
              <FieldError errors={[fieldState.error]} className="flex-1" />
              <span
                className={cn(
                  "ml-auto shrink-0 text-xs text-muted-foreground tabular-nums",
                  length >= max && "text-destructive"
                )}
              >
                {length} / {max}
              </span>
            </div>
          </Field>
        )
      }}
    />
  )
}
