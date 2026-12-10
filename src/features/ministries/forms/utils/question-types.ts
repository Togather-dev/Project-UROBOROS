import type { QuestionType } from "@/features/ministries/forms/schemas/form-builder.schema"

export type QuestionTypeInfo = {
  type: QuestionType
  label: string
  icon: string
  /** Answered by picking options, which the builder then edits. */
  hasOptions: boolean
  /** Greyed stand-in for the answer field in the builder. */
  preview: string
}

/** Every question type, in the order the type picker lists them (as in v2). */
export const QUESTION_TYPE_INFO: readonly QuestionTypeInfo[] = [
  {
    type: "multiple_choice",
    label: "Choose multiple",
    icon: "mingcute:checkbox-line",
    hasOptions: true,
    preview: "",
  },
  {
    type: "single_choice",
    label: "Choose one",
    icon: "mingcute:radio-button-line",
    hasOptions: true,
    preview: "",
  },
  {
    type: "short_text",
    label: "Short text",
    icon: "mingcute:text-line",
    hasOptions: false,
    preview: "Short answer text",
  },
  {
    type: "long_text",
    label: "Long text",
    icon: "mingcute:paragraph-line",
    hasOptions: false,
    preview: "Long answer text",
  },
  {
    type: "number",
    label: "Number",
    icon: "mingcute:hashtag-line",
    hasOptions: false,
    preview: "Number",
  },
  {
    type: "email",
    label: "Email",
    icon: "mingcute:mail-line",
    hasOptions: false,
    preview: "Email address",
  },
  {
    type: "phone",
    label: "Phone",
    icon: "mingcute:phone-line",
    hasOptions: false,
    preview: "UK mobile number",
  },
  {
    type: "date",
    label: "Date",
    icon: "mingcute:calendar-line",
    hasOptions: false,
    preview: "Date",
  },
]

export const questionTypeInfo = (type: QuestionType) =>
  QUESTION_TYPE_INFO.find((info) => info.type === type) ?? QUESTION_TYPE_INFO[2]
