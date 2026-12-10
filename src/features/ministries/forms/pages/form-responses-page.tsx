import { useMemo, useState } from "react"
import { Icon } from "@iconify/react"
import { useParams } from "react-router-dom"

import { UserAvatar } from "@/components/common/UserAvatar"
import PageLayout from "@/components/layout/page-layout"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  FormPageNotice,
  FormPageSkeleton,
} from "@/features/ministries/forms/components/form-page-notice"
import { QuestionSummaryCard } from "@/features/ministries/forms/components/question-summary-card"
import { useFormsAccess } from "@/features/ministries/forms/hooks/use-forms-access"
import {
  useFormDetail,
  useFormResponses,
} from "@/features/ministries/forms/hooks/use-forms"
import type {
  AnswerPage,
  FormResponse,
} from "@/features/ministries/forms/types/form.types"
import {
  canManageForm,
  toAnswerPages,
} from "@/features/ministries/forms/utils/form.utils"
import { formPaths } from "@/features/ministries/forms/utils/form-paths"
import {
  answerIn,
  formatAnswer,
  respondentName,
} from "@/features/ministries/forms/utils/responses"
import { plural } from "@/features/ministries/utils/ministry.utils"
import { formatDateTime, timeAgo } from "@/lib/format"
import { cn } from "@/lib/utils"

/** `/ministries/:ministryId/forms/:formId/responses`: for the form's managers. */
export default function FormResponsesPage() {
  const { ministryId = "", formId = "" } = useParams()
  const form = useFormDetail(formId)
  const access = useFormsAccess(ministryId)
  const allowed = form.data ? canManageForm(form.data, access) : false
  const responses = useFormResponses(formId, allowed)
  const pages = useMemo(
    () => (form.data ? toAnswerPages(form.data) : []),
    [form.data]
  )

  const content = (() => {
    if (form.isPending || access.isLoading) return <FormPageSkeleton />
    if (form.isError || !form.data || form.data.ministry_id !== ministryId) {
      return (
        <FormPageNotice
          ministryId={ministryId}
          icon="mingcute:file-search-line"
          title="Form not found"
          description="It may have been deleted, or it isn't shared with you."
        />
      )
    }
    if (!allowed) {
      return (
        <FormPageNotice
          ministryId={ministryId}
          icon="mingcute:lock-line"
          title="You can't see these responses"
          description="Only the people who manage this form can."
        />
      )
    }
    if (responses.isPending) return <FormPageSkeleton />
    if (responses.isError) {
      return (
        <FormPageNotice
          ministryId={ministryId}
          icon="mingcute:wifi-off-line"
          title="Couldn't load responses"
          description="Check your connection and try again."
          action={
            <Button variant="outline" onClick={() => responses.refetch()}>
              Try again
            </Button>
          }
        />
      )
    }
    if (responses.data.length === 0) {
      return (
        <FormPageNotice
          ministryId={ministryId}
          icon="mingcute:inbox-line"
          title="No responses yet"
          description={
            form.data.status === "open"
              ? "Answers will show here as members submit them."
              : "Open the form so members can answer it."
          }
        />
      )
    }
    return <ResponsesView pages={pages} responses={responses.data} />
  })()

  const count = responses.data?.length

  return (
    <PageLayout
      title={form.data?.title ?? "Responses"}
      description={
        count !== undefined && allowed ? plural(count, "response") : "Responses"
      }
      back={{ to: formPaths.list(ministryId), label: "Back to forms" }}
      contentClassName="bg-brand-surface/50"
    >
      {content}
    </PageLayout>
  )
}

function ResponsesView({
  pages,
  responses,
}: {
  pages: AnswerPage[]
  responses: FormResponse[]
}) {
  const [selected, setSelected] = useState<FormResponse | null>(null)
  // Questions are numbered across the whole form.
  const numbered = useMemo(() => {
    let next = 1
    return pages.map((page) => ({
      ...page,
      questions: page.questions.map((question) => ({
        question,
        number: next++,
      })),
    }))
  }, [pages])
  const showPageHeadings = pages.length > 1

  return (
    <Tabs defaultValue="summary" className="mx-auto w-full max-w-3xl gap-4">
      <TabsList className="w-full justify-between group-data-horizontal/tabs:h-auto">
        <TabsTrigger value="summary" className="flex-1 px-3 py-2">
          <Icon icon="mingcute:chart-bar-line" />
          Summary
        </TabsTrigger>
        <TabsTrigger value="individual" className="flex-1 px-3 py-2">
          <Icon icon="mingcute:user-3-line" />
          Individual
        </TabsTrigger>
      </TabsList>

      <TabsContent value="summary" className="flex flex-col gap-6">
        {numbered.map((page, pageIndex) => (
          <section key={pageIndex} className="flex flex-col gap-3">
            {(showPageHeadings || page.title) && (
              <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {page.title || `Page ${pageIndex + 1}`}
              </h3>
            )}
            {page.questions.map(({ question, number }) => (
              <QuestionSummaryCard
                key={question.id}
                question={question}
                number={number}
                responses={responses}
              />
            ))}
          </section>
        ))}
      </TabsContent>

      <TabsContent value="individual">
        <ul className="flex flex-col overflow-hidden rounded-xl border border-brand-outline bg-white shadow-card">
          {responses.map((response) => (
            <li
              key={response.id}
              className="border-b border-brand-outline last:border-b-0"
            >
              <button
                type="button"
                onClick={() => setSelected(response)}
                className="flex w-full items-center gap-3 px-3 py-3 text-left transition-colors outline-none hover:bg-brand-surface/60 focus-visible:bg-brand-surface sm:px-4"
              >
                <UserAvatar person={response.respondent} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-medium text-primary">
                    {respondentName(response.respondent)}
                  </span>
                  {response.submitted_at && (
                    <span className="text-xs text-muted-foreground">
                      Submitted {timeAgo(response.submitted_at)}
                    </span>
                  )}
                </span>
                <Icon
                  icon="mingcute:right-line"
                  className="size-4 shrink-0 text-muted-foreground"
                />
              </button>
            </li>
          ))}
        </ul>
      </TabsContent>

      <Sheet
        open={selected !== null}
        onOpenChange={(open) => !open && setSelected(null)}
      >
        <SheetContent className="w-full gap-0 p-0 text-primary sm:max-w-lg data-[side=right]:sm:max-w-lg">
          {selected && (
            <>
              <SheetHeader className="flex-row items-center gap-3 border-b border-brand-outline px-5 py-5">
                <UserAvatar person={selected.respondent} size="lg" />
                <div className="flex min-w-0 flex-col gap-0.5 pr-8">
                  <SheetTitle className="truncate text-lg font-bold text-primary">
                    {respondentName(selected.respondent)}
                  </SheetTitle>
                  <SheetDescription>
                    {selected.submitted_at
                      ? `Submitted ${formatDateTime(selected.submitted_at)}`
                      : "Submitted"}
                  </SheetDescription>
                </div>
              </SheetHeader>
              <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 py-4">
                {numbered.map((page, pageIndex) => (
                  <section key={pageIndex} className="flex flex-col gap-3">
                    {(showPageHeadings || page.title) && (
                      <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                        {page.title || `Page ${pageIndex + 1}`}
                      </h3>
                    )}
                    <dl className="flex flex-col gap-3">
                      {page.questions.map(({ question, number }) => {
                        const answer = formatAnswer(
                          question,
                          answerIn(selected, question.id)
                        )
                        return (
                          <div
                            key={question.id}
                            className="flex flex-col gap-1 rounded-xl bg-brand-surface px-3.5 py-3"
                          >
                            <dt className="text-xs font-medium text-muted-foreground">
                              {number}. {question.question}
                            </dt>
                            <dd
                              className={cn(
                                "text-sm break-words whitespace-pre-line",
                                answer === "—" && "text-muted-foreground"
                              )}
                            >
                              {answer}
                            </dd>
                          </div>
                        )
                      })}
                    </dl>
                  </section>
                ))}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </Tabs>
  )
}
