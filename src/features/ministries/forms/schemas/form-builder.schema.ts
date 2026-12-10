import { z } from "zod"

import { Constants } from "@/types/database"

export const QUESTION_TYPES = Constants.public.Enums.form_question_type
export type QuestionType = (typeof QUESTION_TYPES)[number]

/** Types answered by picking from options rather than typing. */
export const isChoiceType = (type: QuestionType) =>
  type === "single_choice" || type === "multiple_choice"

/** One option of a choice question. */
export const formOptionSchema = z.object({
  /** Set once saved; unsaved options have none. */
  id: z.string().optional(),
  label: z.string().trim().min(1, "Options can't be empty"),
})

/** One question on a page. `options` only matters for choice types. */
export const formQuestionSchema = z
  .object({
    id: z.string().optional(),
    question: z.string().trim().min(1, "Every question needs text"),
    question_type: z.enum(QUESTION_TYPES),
    required: z.boolean(),
    options: z.array(formOptionSchema),
  })
  .refine((q) => !isChoiceType(q.question_type) || q.options.length > 0, {
    message: "Choice questions need at least one option",
  })

/** One page of the form: a titled section holding questions. */
export const formPageSchema = z.object({
  id: z.string().optional(),
  title: z.string(),
  description: z.string(),
  questions: z.array(formQuestionSchema),
})

/** What the builder binds to: the form's heading plus its pages. */
export const formBuilderSchema = z.object({
  title: z.string().trim().min(1, "Form title is required"),
  description: z.string(),
  pages: z.array(formPageSchema).min(1),
})

export type FormOptionValues = z.infer<typeof formOptionSchema>
export type FormQuestionValues = z.infer<typeof formQuestionSchema>
export type FormPageValues = z.infer<typeof formPageSchema>
export type FormBuilderValues = z.infer<typeof formBuilderSchema>

export const EMPTY_OPTION: FormOptionValues = { label: "" }

export const EMPTY_QUESTION: FormQuestionValues = {
  question: "",
  question_type: "short_text",
  required: true,
  options: [],
}

export const EMPTY_FORM_PAGE: FormPageValues = {
  title: "",
  description: "",
  questions: [EMPTY_QUESTION],
}

export const EMPTY_FORM: FormBuilderValues = {
  title: "",
  description: "",
  pages: [EMPTY_FORM_PAGE],
}
