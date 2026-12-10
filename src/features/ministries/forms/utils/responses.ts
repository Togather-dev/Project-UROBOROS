import { format, parseISO } from "date-fns"

import type { AnswerQuestion } from "@/features/ministries/forms/schemas/answer.schema"
import type {
  FormRespondent,
  FormResponse,
} from "@/features/ministries/forms/types/form.types"
import type { Json } from "@/types/database"

/** How one question's answers roll up on the Summary tab. */
export type QuestionSummary =
  | {
      kind: "choice"
      /** Respondents who answered this question. */
      answered: number
      /** `percent` is of `answered`, so multiple choice can total over 100. */
      options: { id: string; label: string; count: number; percent: number }[]
    }
  | {
      kind: "number"
      answered: number
      average: number
      min: number
      max: number
    }
  | {
      kind: "text"
      answered: number
      /** Newest first, like the responses themselves. */
      entries: {
        submissionId: string
        text: string
        respondentName: string
        submittedAt: string | null
      }[]
    }

/** "First Last", or a stand-in when the member's profile has been removed. */
export const respondentName = (respondent: FormRespondent) =>
  respondent
    ? `${respondent.first_name ?? ""} ${respondent.last_name ?? ""}`.trim() ||
      "Unnamed member"
    : "Former member"

/** The stored answer to `questionId` in one response, or undefined if skipped. */
export const answerIn = (response: FormResponse, questionId: string) =>
  response.answers.find((answer) => answer.question_id === questionId)?.value

const isAnswered = (value: Json | undefined) =>
  value != null && value !== "" && !(Array.isArray(value) && value.length === 0)

/**
 * A stored answer as readable text: option ids become their labels, multiple
 * choices are joined, dates formatted, and a skipped question shows "—".
 */
export const formatAnswer = (
  question: AnswerQuestion,
  value: Json | undefined
): string => {
  if (!isAnswered(value)) return "—"

  const labelOf = (id: Json) =>
    question.options.find((option) => option.id === id)?.label ??
    "(removed option)"

  switch (question.question_type) {
    case "single_choice":
      return labelOf(value!)
    case "multiple_choice":
      return Array.isArray(value) ? value.map(labelOf).join(", ") : "—"
    case "date":
      // parseISO reads "YYYY-MM-DD" as local time, so the day doesn't shift.
      return format(parseISO(String(value)), "MMMM d, yyyy")
    default:
      return String(value)
  }
}

/** Rolls up every response's answer to one question for the Summary tab. */
export const summarizeQuestion = (
  question: AnswerQuestion,
  responses: FormResponse[]
): QuestionSummary => {
  const answeredResponses = responses.filter((response) =>
    isAnswered(answerIn(response, question.id))
  )
  const answered = answeredResponses.length

  if (
    question.question_type === "single_choice" ||
    question.question_type === "multiple_choice"
  ) {
    const counts = new Map<string, number>()
    for (const response of answeredResponses) {
      const value = answerIn(response, question.id)
      const picked = Array.isArray(value) ? value : [value]
      for (const id of picked) {
        counts.set(String(id), (counts.get(String(id)) ?? 0) + 1)
      }
    }

    return {
      kind: "choice",
      answered,
      options: question.options.map((option) => {
        const count = option.id ? (counts.get(option.id) ?? 0) : 0
        return {
          id: option.id ?? option.label,
          label: option.label,
          count,
          percent: answered ? Math.round((count / answered) * 100) : 0,
        }
      }),
    }
  }

  if (question.question_type === "number") {
    const numbers = answeredResponses
      .map((response) => Number(answerIn(response, question.id)))
      .filter((n) => Number.isFinite(n))

    return {
      kind: "number",
      answered,
      average: numbers.length
        ? numbers.reduce((sum, n) => sum + n, 0) / numbers.length
        : 0,
      min: numbers.length ? Math.min(...numbers) : 0,
      max: numbers.length ? Math.max(...numbers) : 0,
    }
  }

  return {
    kind: "text",
    answered,
    entries: answeredResponses.map((response) => ({
      submissionId: response.id,
      text: formatAnswer(question, answerIn(response, question.id)),
      respondentName: respondentName(response.respondent),
      submittedAt: response.submitted_at,
    })),
  }
}
