import { useState } from "react"
import { Icon } from "@iconify/react"

import { Button } from "@/components/ui/button"
import type { AnswerQuestion } from "@/features/ministries/forms/schemas/answer.schema"
import type { FormResponse } from "@/features/ministries/forms/types/form.types"
import { summarizeQuestion } from "@/features/ministries/forms/utils/responses"
import { questionTypeInfo } from "@/features/ministries/forms/utils/question-types"
import { timeAgo } from "@/lib/format"

const TEXT_PREVIEW = 3

const formatNumber = (value: number) =>
  value.toLocaleString(undefined, { maximumFractionDigits: 2 })

/** How everyone answered one question, on the Summary tab. */
export function QuestionSummaryCard({
  question,
  number,
  responses,
}: {
  question: AnswerQuestion
  number: number
  responses: FormResponse[]
}) {
  const summary = summarizeQuestion(question, responses)
  const info = questionTypeInfo(question.question_type)
  const [showAll, setShowAll] = useState(false)

  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-brand-outline bg-white p-4 shadow-card sm:p-6">
      <header className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-tint text-primary">
          <Icon icon={info.icon} className="size-4.5" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h4 className="font-medium break-words text-primary">
            {number}. {question.question}
          </h4>
          <p className="text-xs text-muted-foreground">
            {summary.answered} of {responses.length} answered
          </p>
        </div>
      </header>

      {summary.answered === 0 ? (
        <p className="text-sm text-muted-foreground">No answers yet.</p>
      ) : summary.kind === "choice" ? (
        <ul className="flex flex-col gap-3">
          {summary.options.map((option) => (
            <li key={option.id} className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="min-w-0 break-words text-primary">
                  {option.label}
                </span>
                <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                  {option.count} · {option.percent}%
                </span>
              </div>
              <span
                className="h-2 overflow-hidden rounded-full bg-brand-tint"
                role="presentation"
              >
                <span
                  className="block h-full rounded-full bg-primary"
                  style={{ width: `${option.percent}%` }}
                />
              </span>
            </li>
          ))}
        </ul>
      ) : summary.kind === "number" ? (
        <dl className="grid grid-cols-3 gap-2">
          {(
            [
              ["Average", summary.average],
              ["Min", summary.min],
              ["Max", summary.max],
            ] as const
          ).map(([label, value]) => (
            <div
              key={label}
              className="flex flex-col items-center gap-0.5 rounded-xl bg-brand-surface px-2 py-3"
            >
              <dd className="text-lg font-bold text-primary tabular-nums">
                {formatNumber(value)}
              </dd>
              <dt className="text-xs text-muted-foreground">{label}</dt>
            </div>
          ))}
        </dl>
      ) : (
        <div className="flex flex-col gap-2">
          <ul className="flex flex-col gap-2">
            {(showAll
              ? summary.entries
              : summary.entries.slice(0, TEXT_PREVIEW)
            ).map((entry) => (
              <li
                key={entry.submissionId}
                className="flex flex-col gap-1 rounded-xl bg-brand-surface px-3.5 py-2.5"
              >
                <p className="text-sm break-words whitespace-pre-line text-primary">
                  {entry.text}
                </p>
                <p className="text-xs text-muted-foreground">
                  {entry.respondentName}
                  {entry.submittedAt && ` · ${timeAgo(entry.submittedAt)}`}
                </p>
              </li>
            ))}
          </ul>
          {summary.entries.length > TEXT_PREVIEW && (
            <Button
              variant="ghost"
              className="self-start text-primary"
              onClick={() => setShowAll((value) => !value)}
            >
              {showAll
                ? "Show less"
                : `View all ${summary.entries.length} answers`}
            </Button>
          )}
        </div>
      )}
    </article>
  )
}
