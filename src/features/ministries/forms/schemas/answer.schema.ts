import { z } from "zod"

import type {
  FormQuestionValues,
  QuestionType,
} from "@/features/ministries/forms/schemas/form-builder.schema"

/**
 * One answer in the answer form's state. Text, email, phone, number and date
 * are strings (date as "YYYY-MM-DD"), a single choice is an option id or null,
 * a multiple choice is a list of option ids.
 */
export type AnswerValue = string | string[] | null

export type Answers = Record<string, AnswerValue>

/** A question as the answer page sees it: always saved, so it has an id. */
export type AnswerQuestion = FormQuestionValues & { id: string }

// UK mobile, the same rule as the mobile app: 07######### or +447#########,
// spaces ignored.
const UK_MOBILE = /^(?:\+44|0)7\d{9}$/
const NUMBER = /^-?\d+(\.\d+)?$/

const REQUIRED = "This question is required"

/** Optional text answers may be left blank; filled ones must pass `check`. */
const blankOr = (check: z.ZodType<string>) =>
  z.union([z.string().trim().length(0), check])

/** The Zod schema for one answer, from the question's type and `required`. */
export const answerSchemaFor = ({
  question_type,
  required,
}: Pick<AnswerQuestion, "question_type" | "required">): z.ZodType => {
  switch (question_type) {
    case "email": {
      const email = z.string().trim().pipe(z.email("Enter a valid email"))
      return required ? email : blankOr(email)
    }
    case "phone": {
      const phone = z
        .string()
        .refine(
          (value) => UK_MOBILE.test(value.replace(/\s+/g, "")),
          "Enter a valid UK mobile number"
        )
      return required
        ? z.string().trim().min(1, REQUIRED).pipe(phone)
        : blankOr(phone)
    }
    case "number": {
      const number = z.string().trim().regex(NUMBER, "Enter a number")
      return required
        ? z.string().trim().min(1, REQUIRED).pipe(number)
        : blankOr(number)
    }
    case "date":
      return required ? z.string().min(1, "Pick a date") : z.string()
    case "single_choice":
      return required
        ? z.string({ error: "Choose an option" })
        : z.string().nullable()
    case "multiple_choice":
      return required
        ? z.array(z.string()).min(1, "Choose at least one option")
        : z.array(z.string())
    default:
      // short_text, long_text
      return required ? z.string().trim().min(1, REQUIRED) : z.string()
  }
}

/** Validates answers keyed by question id (a page, or the whole form). */
export const answersSchemaFor = (questions: AnswerQuestion[]) =>
  z.object(
    Object.fromEntries(
      questions.map((question) => [question.id, answerSchemaFor(question)])
    )
  )

/** The unanswered value each input starts from. */
export const emptyAnswerFor = (type: QuestionType): AnswerValue => {
  if (type === "single_choice") return null
  if (type === "multiple_choice") return []
  return ""
}

const isBlank = (value: AnswerValue) =>
  value == null ||
  (Array.isArray(value) ? value.length === 0 : value.trim() === "")

/** One stored answer, as `submit_form_response` takes it. */
export type AnswerPayloadItem = {
  question_id: string
  value: string | number | string[]
}

/**
 * What `submit_form_response` stores: one entry per answered question, with
 * numbers as JSON numbers and text trimmed. Blank optional answers are left out.
 */
export const toAnswerPayload = (
  questions: AnswerQuestion[],
  answers: Answers
): AnswerPayloadItem[] =>
  questions.flatMap((question): AnswerPayloadItem[] => {
    const value = answers[question.id] ?? null
    if (isBlank(value)) return []
    if (Array.isArray(value)) return [{ question_id: question.id, value }]

    const text = (value as string).trim()
    return [
      {
        question_id: question.id,
        value:
          question.question_type === "number"
            ? Number(text)
            : question.question_type === "phone"
              ? text.replace(/\s+/g, "")
              : text,
      },
    ]
  })

/** True once any answer has something in it. */
export const hasAnyAnswer = (answers: Answers) =>
  Object.values(answers).some((value) => !isBlank(value))
