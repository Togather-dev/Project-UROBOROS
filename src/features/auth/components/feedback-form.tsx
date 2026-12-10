import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"

import { ImageAttachmentInput } from "@/components/common/ImageAttachmentInput"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  FEEDBACK_MAX_ATTACHMENTS,
  feedbackSchema,
  type FeedbackInput,
} from "@/features/auth/schemas/feedbackSchema"
import { Icon } from "@iconify/react"
import { Label } from "@/components/ui/label"

export default function FeedbackForm() {
  const form = useForm<FeedbackInput>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      description: "",
      attachments: [],
    },
    mode: "onSubmit",
  })

  const onSubmit = (data: FeedbackInput) => {
    console.log(data)
  }

  return (
    <form
      className="rounded-xl border border-border bg-card p-4 sm:p-6"
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
    >
      <FieldGroup>
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="feedback-name">
                Name{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </FieldLabel>
              <Input
                {...field}
                id="feedback-name"
                autoComplete="name"
                aria-invalid={fieldState.invalid}
                placeholder="Enter your name"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="feedback-email">Email</FieldLabel>
              <Input
                {...field}
                id="feedback-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                aria-invalid={fieldState.invalid}
                placeholder="Enter your email"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="subject"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="feedback-subject">Subject</FieldLabel>
              <Input
                {...field}
                id="feedback-subject"
                aria-invalid={fieldState.invalid}
                placeholder="Enter the subject of your feedback..."
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="description"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="feedback-description">
                Description
                <Label className="font-normal text-muted-foreground">
                  (optional)
                </Label>
              </FieldLabel>
              <Textarea
                {...field}
                id="feedback-description"
                aria-invalid={fieldState.invalid}
                placeholder="Share your suggestions for improvement..."
              />
              <FieldDescription>
                Please be specific about what you&apos;d like to see improved.
              </FieldDescription>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="attachments"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="feedback-attachments">
                Attach Image(s)
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </FieldLabel>
              <ImageAttachmentInput
                id="feedback-attachments"
                inputRef={field.ref}
                name={field.name}
                files={field.value}
                maxAttachments={FEEDBACK_MAX_ATTACHMENTS}
                accept="image/jpeg,image/png,image/webp,image/gif"
                onBlur={field.onBlur}
                onFilesChange={(files) => {
                  form.clearErrors("attachments")
                  field.onChange(files)
                }}
              />

              <FieldDescription>
                Add up to 10 images, 10 MB each.
              </FieldDescription>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <div className="rounded-lg border border-border bg-muted/20 p-4 text-sm text-primary">
          <div className="mb-2 flex items-center gap-2 font-medium">
            <Icon icon="mingcute:bulb-2-ai-line" />
            <span>What kind of feedback is helpful?</span>
          </div>
          <ul className="ml-5 list-disc space-y-1 text-xs text-primary/80 sm:text-sm">
            <li>Feature requests that would make your experience better</li>
            <li>Suggestions to improve existing functionalities</li>
            <li>Reports of confusing or difficult to use interfaces</li>
            <li>Ideas for new features or reports you&apos;d like to see</li>
          </ul>
        </div>

        {form.formState.errors.root && (
          <FieldError errors={[form.formState.errors.root]} />
        )}

        <Button
          type="submit"
          className="w-full sm:ml-auto sm:w-auto"
          disabled={form.formState.isSubmitting}
        >
          <Icon icon="mingcute:send-line" />
          {form.formState.isSubmitting ? "Submitting..." : "Submit Feedback"}
        </Button>
      </FieldGroup>
    </form>
  )
}
