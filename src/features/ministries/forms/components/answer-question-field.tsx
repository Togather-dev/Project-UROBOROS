import { useState } from "react"
import { Icon } from "@iconify/react"
import { format, parseISO } from "date-fns"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Checkbox } from "@/components/ui/checkbox"
import { FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import type {
  AnswerQuestion,
  AnswerValue,
} from "@/features/ministries/forms/schemas/answer.schema"
import { cn } from "@/lib/utils"

/** Input type and placeholder for the single-line answers (as in v2). */
const TEXT_INPUTS: Partial<
  Record<
    AnswerQuestion["question_type"],
    {
      type: string
      placeholder: string
      inputMode?: "decimal" | "tel" | "email"
      autoComplete?: string
    }
  >
> = {
  short_text: { type: "text", placeholder: "Your answer" },
  email: {
    type: "email",
    placeholder: "name@example.com",
    inputMode: "email",
    autoComplete: "email",
  },
  phone: {
    type: "tel",
    placeholder: "07123 456789",
    inputMode: "tel",
    autoComplete: "tel",
  },
  number: { type: "text", placeholder: "0", inputMode: "decimal" },
}

interface AnswerQuestionFieldProps {
  question: AnswerQuestion
  number: number
  value: AnswerValue
  error?: string
  onChange: (value: AnswerValue) => void
}

/** One question on the answer page, with the input its type calls for. */
export function AnswerQuestionField({
  question,
  number,
  value,
  error,
  onChange,
}: AnswerQuestionFieldProps) {
  const id = `answer-${question.id}`
  const labelId = `${id}-label`

  return (
    <fieldset
      className={cn(
        "flex flex-col gap-3 rounded-2xl border border-brand-outline bg-white p-4 shadow-card sm:p-6",
        error && "border-destructive/50"
      )}
      aria-labelledby={labelId}
      data-invalid={Boolean(error) || undefined}
    >
      <legend className="sr-only">{question.question}</legend>
      <label
        id={labelId}
        htmlFor={id}
        className="flex gap-2 font-medium text-primary"
      >
        <span className="text-muted-foreground tabular-nums">{number}.</span>
        <span className="min-w-0 flex-1 break-words">
          {question.question}
          {question.required && (
            <span className="ml-1 text-destructive" aria-label="required">
              *
            </span>
          )}
        </span>
      </label>

      <AnswerInput
        id={id}
        question={question}
        value={value}
        invalid={Boolean(error)}
        onChange={onChange}
      />

      {error && <FieldError>{error}</FieldError>}
    </fieldset>
  )
}

function AnswerInput({
  id,
  question,
  value,
  invalid,
  onChange,
}: {
  id: string
  question: AnswerQuestion
  value: AnswerValue
  invalid: boolean
  onChange: (value: AnswerValue) => void
}) {
  const text = TEXT_INPUTS[question.question_type]

  switch (question.question_type) {
    case "long_text":
      return (
        <Textarea
          id={id}
          value={(value as string) ?? ""}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Your answer"
          aria-invalid={invalid}
          className="min-h-28"
        />
      )

    case "single_choice":
      return (
        <RadioGroup
          id={id}
          value={value ?? null}
          onValueChange={(next) => onChange(next as string)}
          aria-invalid={invalid}
          className="gap-1.5"
        >
          {question.options.map((option) => {
            const optionId = `${id}-${option.id}`
            return (
              <ChoiceRow key={option.id} htmlFor={optionId}>
                <RadioGroupItem id={optionId} value={option.id!} />
                {option.label}
              </ChoiceRow>
            )
          })}
        </RadioGroup>
      )

    case "multiple_choice": {
      const picked = Array.isArray(value) ? value : []
      return (
        <div id={id} className="flex flex-col gap-1.5" role="group">
          {question.options.map((option) => {
            const optionId = `${id}-${option.id}`
            return (
              <ChoiceRow key={option.id} htmlFor={optionId}>
                <Checkbox
                  id={optionId}
                  checked={picked.includes(option.id!)}
                  aria-invalid={invalid}
                  onCheckedChange={(checked) =>
                    onChange(
                      checked
                        ? [...picked, option.id!]
                        : picked.filter((picked) => picked !== option.id)
                    )
                  }
                />
                {option.label}
              </ChoiceRow>
            )
          })}
        </div>
      )
    }

    case "date":
      return (
        <DateAnswer
          id={id}
          value={(value as string) ?? ""}
          invalid={invalid}
          required={question.required}
          onChange={onChange}
        />
      )

    default:
      return (
        <Input
          id={id}
          type={text?.type ?? "text"}
          inputMode={text?.inputMode}
          autoComplete={text?.autoComplete ?? "off"}
          placeholder={text?.placeholder ?? "Your answer"}
          value={(value as string) ?? ""}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={invalid}
          className="h-10 sm:max-w-md"
        />
      )
  }
}

function ChoiceRow({
  htmlFor,
  children,
}: {
  htmlFor: string
  children: React.ReactNode
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="flex cursor-pointer items-center gap-3 rounded-xl border border-brand-outline px-3.5 py-3 text-sm text-primary transition-colors hover:bg-brand-surface has-data-checked:border-primary/30 has-data-checked:bg-brand-tint"
    >
      {children}
    </label>
  )
}

function DateAnswer({
  id,
  value,
  invalid,
  required,
  onChange,
}: {
  id: string
  value: string
  invalid: boolean
  required: boolean
  onChange: (value: AnswerValue) => void
}) {
  const [open, setOpen] = useState(false)
  // "YYYY-MM-DD" read as local time, so the picked day never shifts.
  const date = value ? parseISO(value) : undefined
  const year = new Date().getFullYear()

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              id={id}
              variant="outline"
              aria-invalid={invalid}
              className={cn(
                "w-full justify-start font-normal sm:w-64",
                !date && "text-muted-foreground"
              )}
            />
          }
        >
          <Icon icon="mingcute:calendar-line" />
          {date ? format(date, "MMMM d, yyyy") : "Pick a date"}
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={date}
            defaultMonth={date}
            captionLayout="dropdown"
            startMonth={new Date(year - 100, 0)}
            endMonth={new Date(year + 10, 11)}
            onSelect={(next) => {
              onChange(next ? format(next, "yyyy-MM-dd") : "")
              setOpen(false)
            }}
          />
        </PopoverContent>
      </Popover>
      {date && !required && (
        <Button variant="ghost" onClick={() => onChange("")}>
          Clear
        </Button>
      )}
    </div>
  )
}
