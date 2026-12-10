import { useMemo, useRef, useState } from "react"
import { Icon } from "@iconify/react"
import { Link, useNavigate, useParams } from "react-router-dom"

import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import PageLayout from "@/components/layout/page-layout"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { AnswerQuestionField } from "@/features/ministries/forms/components/answer-question-field"
import {
  FormPageNotice,
  FormPageSkeleton,
} from "@/features/ministries/forms/components/form-page-notice"
import { useFormsAccess } from "@/features/ministries/forms/hooks/use-forms-access"
import {
  useFormDetail,
  useMySubmission,
  useSubmitFormResponse,
} from "@/features/ministries/forms/hooks/use-forms"
import { useLeaveGuard } from "@/features/ministries/forms/hooks/use-leave-guard"
import {
  answersSchemaFor,
  emptyAnswerFor,
  hasAnyAnswer,
  toAnswerPayload,
  type Answers,
  type AnswerValue,
} from "@/features/ministries/forms/schemas/answer.schema"
import type {
  AnswerPage,
  FormForEdit,
} from "@/features/ministries/forms/types/form.types"
import {
  canManageForm,
  toAnswerPages,
} from "@/features/ministries/forms/utils/form.utils"
import { formPaths } from "@/features/ministries/forms/utils/form-paths"
import { cn } from "@/lib/utils"

/** `/ministries/:ministryId/forms/:formId`: a member fills in a form. */
export default function AnswerFormPage() {
  const { ministryId = "", formId = "" } = useParams()
  const form = useFormDetail(formId)
  const mySubmission = useMySubmission(formId)
  const access = useFormsAccess(ministryId)
  const canManage = form.data ? canManageForm(form.data, access) : false

  const notice = (
    icon: string,
    title: string,
    description?: string,
    action?: React.ReactNode
  ) => (
    <FormPageNotice
      ministryId={ministryId}
      icon={icon}
      title={title}
      description={description}
      action={action}
    />
  )
  const editButton = (
    <Button
      variant="outline"
      render={<Link to={formPaths.edit(ministryId, formId)} />}
      nativeButton={false}
    >
      <Icon icon="mingcute:edit-2-line" />
      Edit form
    </Button>
  )

  // The gates, in the mobile app's order.
  const content = (() => {
    if (form.isPending || mySubmission.isPending) return <FormPageSkeleton />
    if (form.isError || mySubmission.isError) {
      return notice(
        "mingcute:wifi-off-line",
        "Couldn't load this form",
        "Check your connection and try again.",
        <Button
          variant="outline"
          onClick={() => {
            form.refetch()
            mySubmission.refetch()
          }}
        >
          Try again
        </Button>
      )
    }
    if (!form.data || form.data.ministry_id !== ministryId) {
      return notice(
        "mingcute:file-search-line",
        "Form not found",
        "It may have been deleted, or it isn't shared with you."
      )
    }
    if (form.data.status === "draft") {
      return notice(
        "mingcute:time-line",
        "Not open yet",
        "This form is still a draft. Publish it so members can answer it.",
        canManage ? editButton : undefined
      )
    }
    if (form.data.status !== "open") {
      return notice(
        "mingcute:lock-line",
        "This form is closed",
        "It's no longer taking responses."
      )
    }
    if (mySubmission.data && !form.data.allow_multiple_submissions) {
      return notice(
        "mingcute:check-circle-line",
        "Response submitted",
        "Thanks! You've already answered this form."
      )
    }
    return <AnswerForm ministryId={ministryId} form={form.data} />
  })()

  return (
    <PageLayout
      title={form.data?.title ?? "Form"}
      back={{ to: formPaths.list(ministryId), label: "Back to forms" }}
      contentClassName="bg-brand-surface/50"
      actions={
        canManage &&
        form.data?.status !== "draft" && (
          <div className="pr-4 md:pr-8">
            <Button
              variant="outline"
              render={<Link to={formPaths.responses(ministryId, formId)} />}
              nativeButton={false}
            >
              <Icon icon="mingcute:chart-bar-line" />
              Responses
            </Button>
          </div>
        )
      }
    >
      {content}
    </PageLayout>
  )
}

/** Error messages per question id, for the questions that fail. */
function validate(page: AnswerPage, answers: Answers) {
  const result = answersSchemaFor(page.questions).safeParse(answers)
  const errors: Record<string, string> = {}
  for (const issue of result.error?.issues ?? []) {
    const questionId = String(issue.path[0])
    errors[questionId] ??= issue.message
  }
  return errors
}

function AnswerForm({
  ministryId,
  form,
}: {
  ministryId: string
  form: FormForEdit
}) {
  const navigate = useNavigate()
  const submit = useSubmitFormResponse()
  const pages = useMemo(() => toAnswerPages(form), [form])
  const questions = useMemo(
    () => pages.flatMap((page) => page.questions),
    [pages]
  )
  const [answers, setAnswers] = useState<Answers>(() =>
    Object.fromEntries(
      questions.map((question) => [
        question.id,
        emptyAnswerFor(question.question_type),
      ])
    )
  )
  const [pageIndex, setPageIndex] = useState(0)
  // Errors only show on pages the member has tried to leave.
  const [attempted, setAttempted] = useState<Set<number>>(new Set())
  const topRef = useRef<HTMLDivElement>(null)

  const guard = useLeaveGuard(hasAnyAnswer(answers) && !submit.isSuccess, {
    title: "Discard your answers?",
    description: "You haven't submitted this form yet.",
    confirmText: "Discard",
  })

  const page = pages[pageIndex]
  const isLast = pageIndex === pages.length - 1
  const errors = attempted.has(pageIndex) ? validate(page, answers) : {}
  // Questions are numbered across the whole form.
  const firstNumber = pages
    .slice(0, pageIndex)
    .reduce((count, previous) => count + previous.questions.length, 1)

  const goTo = (index: number) => {
    setPageIndex(index)
    topRef.current?.scrollIntoView({ block: "start" })
  }

  const showFirstError = () =>
    requestAnimationFrame(() =>
      document
        .querySelector("[data-answer-form] [data-invalid]")
        ?.scrollIntoView({ behavior: "smooth", block: "center" })
    )

  const onNext = () => {
    setAttempted((previous) => new Set(previous).add(pageIndex))
    if (Object.keys(validate(page, answers)).length > 0) return showFirstError()
    goTo(pageIndex + 1)
  }

  const onSubmit = () => {
    const firstInvalid = pages.findIndex(
      (candidate) => Object.keys(validate(candidate, answers)).length > 0
    )
    if (firstInvalid !== -1) {
      setAttempted((previous) => new Set(previous).add(firstInvalid))
      if (firstInvalid !== pageIndex) goTo(firstInvalid)
      return showFirstError()
    }
    submit.mutate(
      { formId: form.id, answers: toAnswerPayload(questions, answers) },
      {
        onSuccess: () => {
          guard.allowLeave()
          navigate(formPaths.list(ministryId))
        },
      }
    )
  }

  const setAnswer = (questionId: string, value: AnswerValue) =>
    setAnswers((previous) => ({ ...previous, [questionId]: value }))

  return (
    <div
      ref={topRef}
      className="mx-auto flex w-full max-w-2xl scroll-mt-8 flex-col gap-4"
      data-answer-form
    >
      {pageIndex === 0 && (
        <header className="overflow-hidden rounded-2xl border border-brand-outline bg-white shadow-card">
          <div className="h-2 bg-primary" />
          <div className="flex flex-col gap-1.5 p-4 sm:p-6">
            <h2 className="text-xl font-bold text-primary sm:text-2xl">
              {form.title}
            </h2>
            {form.description && (
              <p className="text-sm whitespace-pre-line text-muted-foreground">
                {form.description}
              </p>
            )}
            {questions.some((question) => question.required) && (
              <p className="pt-1 text-xs text-muted-foreground">
                <span className="text-destructive">*</span> Required
              </p>
            )}
          </div>
        </header>
      )}

      {pages.length > 1 && (
        <div className="flex items-center gap-3">
          <span className="shrink-0 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Page {pageIndex + 1} of {pages.length}
          </span>
          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-brand-tint">
            <span
              className="block h-full rounded-full bg-primary transition-[width]"
              style={{ width: `${((pageIndex + 1) / pages.length) * 100}%` }}
            />
          </span>
        </div>
      )}

      {(page.title || page.description) && (
        <section className="flex flex-col gap-1 rounded-2xl border border-brand-outline bg-white p-4 shadow-card sm:px-6">
          {page.title && (
            <h3 className="text-lg font-semibold text-primary">{page.title}</h3>
          )}
          {page.description && (
            <p className="text-sm whitespace-pre-line text-muted-foreground">
              {page.description}
            </p>
          )}
        </section>
      )}

      {page.questions.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-brand-outline bg-white/60 p-6 text-center text-sm text-muted-foreground">
          Nothing to answer on this page.
        </p>
      ) : (
        page.questions.map((question, index) => (
          <AnswerQuestionField
            key={question.id}
            question={question}
            number={firstNumber + index}
            value={answers[question.id] ?? null}
            error={errors[question.id]}
            onChange={(value) => setAnswer(question.id, value)}
          />
        ))
      )}

      <footer
        className={cn(
          "flex items-center gap-3 pt-2",
          pageIndex === 0 ? "justify-end" : "justify-between"
        )}
      >
        {pageIndex > 0 && (
          <Button
            variant="outline"
            onClick={() => goTo(pageIndex - 1)}
            disabled={submit.isPending}
          >
            <Icon icon="mingcute:left-line" />
            Back
          </Button>
        )}
        {isLast ? (
          <Button onClick={onSubmit} disabled={submit.isPending}>
            {submit.isPending ? (
              <Spinner />
            ) : (
              <Icon icon="mingcute:send-line" />
            )}
            Submit
          </Button>
        ) : (
          <Button onClick={onNext}>
            Next
            <Icon icon="mingcute:right-line" />
          </Button>
        )}
      </footer>

      <ConfirmDialog {...guard.confirmProps} />
    </div>
  )
}
