import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { formKeys } from "@/features/ministries/forms/hooks/forms-keys"
import {
  deleteForm,
  FORMS_PAGE_SIZE,
  getFormForEdit,
  getFormResponses,
  getMinistryForms,
  getMySubmission,
  saveForm,
  setFormAudience,
  setFormStatus,
  submitFormResponse,
} from "@/features/ministries/forms/services/forms.service"
import type { FormsFilter } from "@/features/ministries/forms/types/form.types"
import { filterToStatus } from "@/features/ministries/forms/utils/form.utils"
import { getErrorMessage } from "@/lib/errors"
import { getNextPageParam } from "@/lib/pagination"

function showError(title: string) {
  return (error: unknown) =>
    toast.add({ title, description: getErrorMessage(error), type: "error" })
}

function useInvalidateForms() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: formKeys.all })
}

/** A ministry's forms, newest first, ten at a time. */
export function useMinistryForms(
  ministryId: string,
  filter: FormsFilter,
  search: string
) {
  return useInfiniteQuery({
    queryKey: formKeys.list(ministryId, filter, search),
    queryFn: ({ pageParam }) =>
      getMinistryForms({
        ministryId,
        status: filterToStatus(filter),
        search,
        page: pageParam,
      }),
    initialPageParam: 0,
    getNextPageParam: getNextPageParam(FORMS_PAGE_SIZE),
    // Keep the old rows on screen while a new filter or search loads.
    placeholderData: (previous) => previous,
    enabled: Boolean(ministryId),
  })
}

/** A form with its pages, questions and options. Null when hidden by RLS. */
export function useFormDetail(formId: string | undefined) {
  return useQuery({
    queryKey: formKeys.detail(formId ?? ""),
    queryFn: () => getFormForEdit(formId!),
    enabled: Boolean(formId),
  })
}

export function useMySubmission(formId: string | undefined) {
  const { user } = useAuth()
  return useQuery({
    queryKey: formKeys.mySubmission(formId ?? "", user?.id),
    queryFn: () => getMySubmission(formId!, user!.id),
    enabled: Boolean(formId && user?.id),
  })
}

export function useFormResponses(formId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: formKeys.responses(formId ?? ""),
    queryFn: () => getFormResponses(formId!),
    enabled: Boolean(formId) && enabled,
  })
}

/**
 * Saves the form, then reads it back: rows added in the builder only get
 * their ids from the database, and the next save needs them to update rather
 * than insert again.
 */
export function useSaveForm() {
  const queryClient = useQueryClient()
  const invalidate = useInvalidateForms()
  return useMutation({
    mutationFn: async (params: Parameters<typeof saveForm>[0]) => {
      const id = await saveForm(params)
      const form = await getFormForEdit(id)
      if (!form) throw new Error("The form was saved but couldn't be reloaded.")
      return form
    },
    onSuccess: (form) => {
      queryClient.setQueryData(formKeys.detail(form.id), form)
      toast.add({ title: "Form saved", type: "success" })
    },
    onError: showError("Couldn't save form"),
    onSettled: invalidate,
  })
}

export function useSetFormStatus() {
  const invalidate = useInvalidateForms()
  return useMutation({
    mutationFn: setFormStatus,
    onSuccess: (_, { status }) =>
      toast.add({
        title: status === "open" ? "Form opened" : "Form closed",
        type: "success",
      }),
    onError: showError("Couldn't update form"),
    onSettled: invalidate,
  })
}

export function useSetFormAudience() {
  const invalidate = useInvalidateForms()
  return useMutation({
    mutationFn: setFormAudience,
    onSuccess: () => toast.add({ title: "Sharing updated", type: "success" }),
    onError: showError("Couldn't update sharing"),
    onSettled: invalidate,
  })
}

export function useDeleteForm() {
  const invalidate = useInvalidateForms()
  return useMutation({
    mutationFn: deleteForm,
    onSuccess: () => toast.add({ title: "Form deleted", type: "success" }),
    onError: showError("Couldn't delete form"),
    onSettled: invalidate,
  })
}

export function useSubmitFormResponse() {
  const invalidate = useInvalidateForms()
  return useMutation({
    mutationFn: submitFormResponse,
    onSuccess: () =>
      toast.add({ title: "Response submitted", type: "success" }),
    onError: showError("Couldn't submit your response"),
    onSettled: invalidate,
  })
}
