import { useState } from "react"
import { Icon } from "@iconify/react"
import { useForm, useWatch } from "react-hook-form"
import { useNavigate, useParams } from "react-router-dom"

import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import PageLayout from "@/components/layout/page-layout"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import { BuilderPages } from "@/features/ministries/forms/components/builder/builder-pages"
import {
  FormPageNotice,
  FormPageSkeleton,
} from "@/features/ministries/forms/components/form-page-notice"
import { useFormsAccess } from "@/features/ministries/forms/hooks/use-forms-access"
import {
  useFormDetail,
  useSaveForm,
} from "@/features/ministries/forms/hooks/use-forms"
import { useLeaveGuard } from "@/features/ministries/forms/hooks/use-leave-guard"
import {
  EMPTY_FORM,
  formBuilderSchema,
  isChoiceType,
  type FormBuilderValues,
} from "@/features/ministries/forms/schemas/form-builder.schema"
import type {
  FormForEdit,
  FormStatus,
} from "@/features/ministries/forms/types/form.types"
import {
  canManageForm,
  FORM_STATUS_LABELS,
  getInvalidPaths,
  toBuilderValues,
} from "@/features/ministries/forms/utils/form.utils"
import { formPaths } from "@/features/ministries/forms/utils/form-paths"

/** `/ministries/:ministryId/forms/new` and `…/forms/:formId/edit`. */
export default function FormBuilderPage() {
  const { ministryId = "", formId } = useParams()
  const access = useFormsAccess(ministryId)
  const form = useFormDetail(formId)
  const back = { to: formPaths.list(ministryId), label: "Back to forms" }
  const title = formId ? "Edit form" : "New form"

  const content = (() => {
    if (access.isLoading || (formId && form.isPending)) {
      return <FormPageSkeleton />
    }
    if (formId && (form.isError || form.data?.ministry_id !== ministryId)) {
      return (
        <FormPageNotice
          ministryId={ministryId}
          icon="mingcute:file-search-line"
          title="Form not found"
          description="It may have been deleted, or it isn't shared with you."
        />
      )
    }
    const saved = form.data ?? null
    const allowed = saved ? canManageForm(saved, access) : access.canCreate
    if (!allowed) {
      return (
        <FormPageNotice
          ministryId={ministryId}
          icon="mingcute:lock-line"
          title="You can't edit this form"
          description="Only the ministry's coordinators and members who manage its groups' forms can."
        />
      )
    }
    return (
      // Remounts once a new form is saved and gets its id.
      <FormBuilder
        key={saved?.id ?? "new"}
        ministryId={ministryId}
        saved={saved}
      />
    )
  })()

  return (
    <PageLayout
      title={title}
      back={back}
      contentClassName="bg-brand-surface/50"
    >
      {content}
    </PageLayout>
  )
}

function FormBuilder({
  ministryId,
  saved,
}: {
  ministryId: string
  saved: FormForEdit | null
}) {
  const navigate = useNavigate()
  const save = useSaveForm()
  const status: FormStatus = saved?.status ?? "draft"
  const methods = useForm<FormBuilderValues>({
    defaultValues: saved ? toBuilderValues(saved) : EMPTY_FORM,
  })
  const { control, getValues, reset, formState } = methods
  const values = useWatch({ control }) as FormBuilderValues
  // Problems are only pointed out once the user has tried to save.
  const [attempted, setAttempted] = useState(false)
  const invalid = attempted ? getInvalidPaths(values) : new Set<string>()
  const [confirmOpen, setConfirmOpen] = useState(false)

  const guard = useLeaveGuard(formState.isDirty && !save.isPending, {
    title: "Discard changes?",
    description: "Your changes to this form haven't been saved.",
    confirmText: "Discard",
  })

  const submit = () => {
    const parsed = formBuilderSchema.safeParse(getValues())
    if (!parsed.success) return
    save.mutate(
      {
        formId: saved?.id,
        ministryId,
        values: withoutStrayOptions(parsed.data),
      },
      {
        onSuccess: (form) => {
          setConfirmOpen(false)
          setAttempted(false)
          if (saved) {
            reset(toBuilderValues(form))
          } else {
            guard.allowLeave()
            navigate(formPaths.edit(ministryId, form.id), { replace: true })
          }
        },
      }
    )
  }

  const onSave = () => {
    const problems = getInvalidPaths(getValues())
    if (problems.size > 0) {
      setAttempted(true)
      toast.add({ title: "Fix the highlighted fields to save", type: "error" })
      // After the highlight renders, bring the first problem into view.
      requestAnimationFrame(() => {
        const first = document.querySelector<HTMLElement>(
          "[data-builder] [aria-invalid='true']"
        )
        first?.scrollIntoView({ behavior: "smooth", block: "center" })
        first?.focus({ preventScroll: true })
      })
      return
    }
    // Members may be answering an open form right now.
    if (status === "open") setConfirmOpen(true)
    else submit()
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4" data-builder>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Badge variant="secondary" className="h-6 px-2.5">
            {FORM_STATUS_LABELS[status]}
          </Badge>
          {formState.isDirty
            ? "Unsaved changes"
            : saved
              ? "All changes saved"
              : null}
        </div>
        <Button onClick={onSave} disabled={save.isPending}>
          {save.isPending ? <Spinner /> : <Icon icon="mingcute:save-2-line" />}
          Save
        </Button>
      </div>

      <BuilderPages methods={methods} invalid={invalid} />

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Update open form?"
        description="This form is open, so members can see and answer it. Your changes will show for them right away."
        confirmText="Save changes"
        isPending={save.isPending}
        onConfirm={submit}
      />
      <ConfirmDialog {...guard.confirmProps} />
    </div>
  )
}

/** Options left over from a type switch only matter for choice questions. */
function withoutStrayOptions(values: FormBuilderValues): FormBuilderValues {
  return {
    ...values,
    pages: values.pages.map((page) => ({
      ...page,
      questions: page.questions.map((question) =>
        isChoiceType(question.question_type)
          ? question
          : { ...question, options: [] }
      ),
    })),
  }
}
