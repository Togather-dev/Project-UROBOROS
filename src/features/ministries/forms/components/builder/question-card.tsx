import { Icon } from "@iconify/react"
import {
  Controller,
  useFieldArray,
  useWatch,
  type UseFormReturn,
} from "react-hook-form"

import { Button } from "@/components/ui/button"
import { FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import {
  ActionMenu,
  ActionMenuItem,
} from "@/features/ministries/components/action-menu"
import {
  EMPTY_OPTION,
  isChoiceType,
  type FormBuilderValues,
  type QuestionType,
} from "@/features/ministries/forms/schemas/form-builder.schema"
import {
  QUESTION_TYPE_INFO,
  questionTypeInfo,
} from "@/features/ministries/forms/utils/question-types"
import { cn } from "@/lib/utils"

const TYPE_ITEMS = QUESTION_TYPE_INFO.map((info) => ({
  value: info.type,
  label: info.label,
}))

interface QuestionCardProps {
  methods: UseFormReturn<FormBuilderValues>
  invalid: Set<string>
  pageIndex: number
  questionIndex: number
  questionCount: number
  onMove: (to: number) => void
  onDuplicate: () => void
  onRemove: () => void
}

/** One question in the builder: its text, type, options and Required switch. */
export function QuestionCard({
  methods,
  invalid,
  pageIndex,
  questionIndex,
  questionCount,
  onMove,
  onDuplicate,
  onRemove,
}: QuestionCardProps) {
  const { control, register } = methods
  const path = `pages.${pageIndex}.questions.${questionIndex}` as const
  const type = useWatch({ control, name: `${path}.question_type` })
  const options = useFieldArray({
    control,
    name: `${path}.options`,
    keyName: "key",
  })
  const info = questionTypeInfo(type)
  const textInvalid = invalid.has(`${path}.question`)
  const needsOption = invalid.has(path)
  const inputId = `question-${pageIndex}-${questionIndex}`

  return (
    <article
      className={cn(
        "flex flex-col overflow-hidden rounded-2xl border border-brand-outline bg-white shadow-card transition-colors focus-within:border-primary/40",
        (textInvalid || needsOption) && "border-destructive/50"
      )}
    >
      <div className="flex flex-col gap-3 p-4 sm:px-6 sm:pt-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <label htmlFor={inputId} className="sr-only">
              Question {questionIndex + 1}
            </label>
            <Input
              id={inputId}
              placeholder="Question"
              className="h-10 bg-brand-surface/60 font-medium"
              aria-invalid={textInvalid}
              {...register(`${path}.question`)}
            />
            {textInvalid && <FieldError>Every question needs text</FieldError>}
          </div>
          <Controller
            control={control}
            name={`${path}.question_type`}
            render={({ field }) => (
              <Select
                items={TYPE_ITEMS}
                value={field.value}
                onValueChange={(value) => {
                  if (!value) return
                  const next = value as QuestionType
                  field.onChange(next)
                  // A choice question starts with one option to fill in.
                  if (isChoiceType(next) && options.fields.length === 0) {
                    options.append(EMPTY_OPTION)
                  }
                  // Hidden blank options would otherwise block saving.
                  if (!isChoiceType(next)) {
                    options.replace(
                      methods
                        .getValues(`${path}.options`)
                        .filter((option) => option.label.trim())
                    )
                  }
                }}
              >
                <SelectTrigger
                  className="w-full bg-white data-[size=default]:h-10 sm:w-48"
                  aria-label="Question type"
                >
                  <Icon
                    icon={info.icon}
                    className="size-4 text-muted-foreground"
                  />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {QUESTION_TYPE_INFO.map((item) => (
                      <SelectItem key={item.type} value={item.type}>
                        <Icon icon={item.icon} className="size-4" />
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            )}
          />
        </div>

        {isChoiceType(type) ? (
          <div className="flex flex-col gap-1.5">
            <ul className="flex flex-col gap-1.5">
              {options.fields.map((option, optionIndex) => {
                const labelPath =
                  `${path}.options.${optionIndex}.label` as const
                const optionInvalid = invalid.has(labelPath)
                return (
                  <li key={option.key} className="flex items-center gap-2">
                    <span
                      aria-hidden
                      className={cn(
                        "size-4 shrink-0 border-2 border-brand-outline",
                        type === "single_choice" ? "rounded-full" : "rounded"
                      )}
                    />
                    <Input
                      placeholder={`Option ${optionIndex + 1}`}
                      aria-label={`Option ${optionIndex + 1}`}
                      aria-invalid={optionInvalid}
                      className="h-9 flex-1"
                      {...register(labelPath)}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove option ${optionIndex + 1}`}
                      onClick={() => options.remove(optionIndex)}
                    >
                      <Icon icon="mingcute:close-line" />
                    </Button>
                  </li>
                )
              })}
            </ul>
            {options.fields.some((_, i) =>
              invalid.has(`${path}.options.${i}.label`)
            ) && <FieldError>Options can't be empty</FieldError>}
            {needsOption && (
              <FieldError>Choice questions need at least one option</FieldError>
            )}
            <Button
              variant="ghost"
              className="self-start text-primary"
              onClick={() => options.append(EMPTY_OPTION)}
            >
              <Icon icon="mingcute:add-line" />
              Add option
            </Button>
          </div>
        ) : (
          <div
            aria-hidden
            className={cn(
              "flex items-center gap-2 rounded-lg border border-dashed border-brand-outline px-3 text-sm text-muted-foreground",
              type === "long_text" ? "h-20 items-start pt-2.5" : "h-10"
            )}
          >
            <Icon icon={info.icon} className="size-4 shrink-0" />
            {info.preview}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-brand-outline bg-brand-surface/40 px-4 py-1.5 sm:px-6">
        <Controller
          control={control}
          name={`${path}.required`}
          render={({ field }) => (
            <label className="flex cursor-pointer items-center gap-2 py-1.5 text-sm text-primary">
              <Switch checked={field.value} onCheckedChange={field.onChange} />
              Required
            </label>
          )}
        />
        <ActionMenu
          trigger="more"
          title="Question"
          label={`Question ${questionIndex + 1} options`}
        >
          <ActionMenuItem
            icon="mingcute:copy-2-line"
            title="Duplicate"
            description="Add a copy below this one"
            onClick={onDuplicate}
          />
          {questionIndex > 0 && (
            <ActionMenuItem
              icon="mingcute:arrow-up-line"
              title="Move up"
              description="Ask it one question earlier"
              onClick={() => onMove(questionIndex - 1)}
            />
          )}
          {questionIndex < questionCount - 1 && (
            <ActionMenuItem
              icon="mingcute:arrow-down-line"
              title="Move down"
              description="Ask it one question later"
              onClick={() => onMove(questionIndex + 1)}
            />
          )}
          <ActionMenuItem
            icon="mingcute:delete-2-line"
            title="Delete question"
            description="Removed when you save the form"
            destructive
            onClick={onRemove}
          />
        </ActionMenu>
      </div>
    </article>
  )
}
