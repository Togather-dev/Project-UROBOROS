import { useState } from "react"
import { Icon } from "@iconify/react"
import { useFieldArray, type UseFormReturn } from "react-hook-form"

import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  ActionMenu,
  ActionMenuItem,
} from "@/features/ministries/components/action-menu"
import { QuestionCard } from "@/features/ministries/forms/components/builder/question-card"
import {
  EMPTY_FORM_PAGE,
  EMPTY_QUESTION,
  type FormBuilderValues,
} from "@/features/ministries/forms/schemas/form-builder.schema"

type Methods = UseFormReturn<FormBuilderValues>

interface BuilderPagesProps {
  methods: Methods
  /** Dotted paths that block saving; see `getInvalidPaths`. */
  invalid: Set<string>
}

/**
 * The whole form on one screen: its heading, then each page as a section
 * with its questions. Pages split the form when members answer it.
 */
export function BuilderPages({ methods, invalid }: BuilderPagesProps) {
  const { control, register } = methods
  const pages = useFieldArray({ control, name: "pages", keyName: "key" })
  const [removing, setRemoving] = useState<number | null>(null)

  return (
    <>
      <section className="flex flex-col gap-4 overflow-hidden rounded-2xl border border-brand-outline bg-white p-4 shadow-card sm:p-6">
        <Field data-invalid={invalid.has("title") || undefined}>
          <FieldLabel htmlFor="form-title">Form title</FieldLabel>
          <Input
            id="form-title"
            placeholder="e.g. Summer retreat sign-up"
            className="h-11 text-base font-semibold"
            aria-invalid={invalid.has("title")}
            {...register("title")}
          />
          {invalid.has("title") && (
            <FieldError>Form title is required</FieldError>
          )}
        </Field>
        <Field>
          <FieldLabel htmlFor="form-description">
            Description{" "}
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          </FieldLabel>
          <Textarea
            id="form-description"
            placeholder="What is this form for?"
            className="min-h-20"
            {...register("description")}
          />
        </Field>
      </section>

      {pages.fields.map((page, pageIndex) => (
        <BuilderPage
          key={page.key}
          methods={methods}
          invalid={invalid}
          pageIndex={pageIndex}
          pageCount={pages.fields.length}
          onRemove={() => setRemoving(pageIndex)}
        />
      ))}

      <Button
        variant="outline"
        className="self-center"
        onClick={() =>
          pages.append({ ...EMPTY_FORM_PAGE, questions: [EMPTY_QUESTION] })
        }
      >
        <Icon icon="mingcute:add-line" />
        Add page
      </Button>

      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={`Delete page ${(removing ?? 0) + 1}?`}
        description="Its questions are removed too. Nothing is deleted until you save the form."
        confirmText="Delete page"
        destructive
        onConfirm={() => {
          if (removing !== null) pages.remove(removing)
          setRemoving(null)
        }}
      />
    </>
  )
}

function BuilderPage({
  methods,
  invalid,
  pageIndex,
  pageCount,
  onRemove,
}: {
  methods: Methods
  invalid: Set<string>
  pageIndex: number
  pageCount: number
  onRemove: () => void
}) {
  const { control, register } = methods
  const questions = useFieldArray({
    control,
    name: `pages.${pageIndex}.questions`,
    keyName: "key",
  })
  const prefix = `pages.${pageIndex}` as const

  return (
    <section
      className="flex flex-col gap-3"
      aria-label={`Page ${pageIndex + 1}`}
    >
      <div className="overflow-hidden rounded-2xl border border-brand-outline bg-white shadow-card">
        <div className="flex items-center justify-between gap-3 bg-primary px-4 py-2 text-primary-foreground sm:px-6">
          <span className="text-xs font-semibold tracking-wide uppercase">
            Page {pageIndex + 1} of {pageCount}
          </span>
          {pageCount > 1 && (
            <ActionMenu
              trigger="more"
              title="Page"
              label={`Page ${pageIndex + 1} options`}
              className="-mr-2 size-8 text-primary-foreground hover:bg-white/15 hover:text-primary-foreground aria-expanded:bg-white/15 aria-expanded:text-primary-foreground"
            >
              <ActionMenuItem
                icon="mingcute:delete-2-line"
                title="Delete page…"
                description="Removes the page and its questions"
                destructive
                onClick={onRemove}
              />
            </ActionMenu>
          )}
        </div>
        <div className="flex flex-col gap-2 p-4 sm:px-6">
          <Input
            placeholder={`Page ${pageIndex + 1} title (optional)`}
            aria-label={`Page ${pageIndex + 1} title`}
            className="h-10 font-medium"
            {...register(`${prefix}.title`)}
          />
          <Textarea
            placeholder="Page description (optional)"
            aria-label={`Page ${pageIndex + 1} description`}
            className="min-h-14"
            {...register(`${prefix}.description`)}
          />
        </div>
      </div>

      {questions.fields.map((question, questionIndex) => (
        <QuestionCard
          key={question.key}
          methods={methods}
          invalid={invalid}
          pageIndex={pageIndex}
          questionIndex={questionIndex}
          questionCount={questions.fields.length}
          onMove={(to) => questions.move(questionIndex, to)}
          onDuplicate={() =>
            questions.insert(questionIndex + 1, {
              ...methods.getValues(`${prefix}.questions.${questionIndex}`),
              // A copy is a new question, with new options.
              id: undefined,
              options: methods
                .getValues(`${prefix}.questions.${questionIndex}.options`)
                .map((option) => ({ label: option.label })),
            })
          }
          onRemove={() => questions.remove(questionIndex)}
        />
      ))}

      {questions.fields.length === 0 && (
        <p className="rounded-2xl border border-dashed border-brand-outline bg-white/60 p-6 text-center text-sm text-muted-foreground">
          This page has no questions yet.
        </p>
      )}

      <Button
        variant="outline"
        className="self-start bg-white"
        onClick={() => questions.append(EMPTY_QUESTION)}
      >
        <Icon icon="mingcute:add-line" />
        Add question
      </Button>
    </section>
  )
}
