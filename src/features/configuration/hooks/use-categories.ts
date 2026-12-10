import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { configurationKeys } from "@/features/configuration/hooks/configuration-keys"
import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from "@/features/configuration/services/categories.service"
import { getErrorMessage } from "@/lib/errors"

export function useCategories() {
  return useQuery({
    queryKey: configurationKeys.categories(),
    queryFn: getCategories,
  })
}

function useCategoryMutation<TVariables>(
  mutationFn: (variables: TVariables) => Promise<void>,
  messages: { success: string; error: string }
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: configurationKeys.categories(),
      })
      toast.add({ title: messages.success, type: "success" })
    },
    onError: (error) =>
      toast.add({
        title: messages.error,
        description: getErrorMessage(error),
        type: "error",
      }),
  })
}

export function useCreateCategory() {
  const { user } = useAuth()
  return useCategoryMutation(
    (name: string) => createCategory({ name, userId: user!.id }),
    { success: "Category added", error: "Unable to add category" }
  )
}

export function useUpdateCategory() {
  return useCategoryMutation(updateCategory, {
    success: "Category updated",
    error: "Unable to update category",
  })
}

export function useDeleteCategory() {
  return useCategoryMutation(deleteCategory, {
    success: "Category deleted",
    error: "Unable to delete category",
  })
}
