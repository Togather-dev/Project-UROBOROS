import { useState, type FormEvent } from "react"
import { Icon } from "@iconify/react"

import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { ActionMenu, ActionMenuItem } from "@/components/common/action-menu"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import {
  IconTile,
  ListCard,
  ListCardRow,
} from "@/features/configuration/components/list-card"
import { LoadError } from "@/features/configuration/components/load-error"
import {
  useCategories,
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
} from "@/features/configuration/hooks/use-categories"
import type { Category } from "@/features/configuration/types/configuration.types"
import { formatDateTime, fullName } from "@/lib/format"

const MAX_NAME_LENGTH = 60

export function CategoriesTab() {
  const { data: categories = [], isLoading, isError, refetch } = useCategories()
  const deleteCategory = useDeleteCategory()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [deleting, setDeleting] = useState<Category | null>(null)

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Categories group events on the calendar.
          {categories.length > 0 &&
            ` ${categories.length} ${categories.length === 1 ? "category" : "categories"}.`}
        </p>
        <Button onClick={openCreate} className="w-full sm:w-auto">
          <Icon icon="mingcute:add-line" />
          Add category
        </Button>
      </div>

      {isLoading ? (
        <ListCard>
          {Array.from({ length: 4 }, (_, i) => (
            <ListCardRow key={i}>
              <Skeleton className="size-10 rounded-xl" />
              <div className="flex flex-1 flex-col gap-1.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-48" />
              </div>
            </ListCardRow>
          ))}
        </ListCard>
      ) : isError ? (
        <LoadError title="Couldn't load categories" onRetry={() => refetch()} />
      ) : categories.length === 0 ? (
        <Empty className="border border-brand-outline bg-white">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Icon icon="mingcute:tag-line" />
            </EmptyMedia>
            <EmptyTitle>No categories yet</EmptyTitle>
            <EmptyDescription>
              Add one to start organising events.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={openCreate}>
              Add category
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <ListCard>
          {categories.map((category) => (
            <ListCardRow key={category.id}>
              <IconTile icon="mingcute:tag-line" />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <p className="truncate font-medium text-primary">
                  {category.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  Added by {fullName(category.creator, "Unknown")} ·{" "}
                  {formatDateTime(category.created_at)}
                </p>
              </div>
              <ActionMenu
                label={`Manage ${category.name}`}
                title="Manage category"
                trigger="more"
              >
                <ActionMenuItem
                  icon="mingcute:edit-2-line"
                  title="Edit"
                  description="Rename this category."
                  onClick={() => {
                    setEditing(category)
                    setFormOpen(true)
                  }}
                />
                <ActionMenuItem
                  icon="mingcute:delete-2-line"
                  title="Delete"
                  description="Remove it from the list."
                  destructive
                  onClick={() => setDeleting(category)}
                />
              </ActionMenu>
            </ListCardRow>
          ))}
        </ListCard>
      )}

      <CategoryFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        category={editing}
        existingNames={categories
          .filter((category) => category.id !== editing?.id)
          .map((category) => category.name?.toLowerCase() ?? "")}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete category?"
        description={`"${deleting?.name}" will be removed. Events using it may need a new category.`}
        confirmText="Delete"
        destructive
        isPending={deleteCategory.isPending}
        onConfirm={() =>
          deleting &&
          deleteCategory.mutate(deleting.id, {
            onSuccess: () => setDeleting(null),
          })
        }
      />
    </div>
  )
}

function CategoryFormDialog({
  open,
  onOpenChange,
  category,
  existingNames,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  category: Category | null
  existingNames: string[]
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 py-5 text-primary sm:max-w-md">
        <DialogHeader className="border-b px-6 pb-4">
          <DialogTitle>
            {category ? "Edit category" : "Add category"}
          </DialogTitle>
          <DialogDescription className="text-xs">
            Give the category a short, clear name.
          </DialogDescription>
        </DialogHeader>
        {open && (
          <CategoryForm
            category={category}
            existingNames={existingNames}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function CategoryForm({
  category,
  existingNames,
  onDone,
}: {
  category: Category | null
  existingNames: string[]
  onDone: () => void
}) {
  const [name, setName] = useState(category?.name ?? "")
  const [error, setError] = useState<string>()
  const createCategory = useCreateCategory()
  const updateCategory = useUpdateCategory()
  const isPending = createCategory.isPending || updateCategory.isPending

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return setError("Name is required.")
    if (existingNames.includes(trimmed.toLowerCase()))
      return setError("A category with this name already exists.")

    if (category) {
      updateCategory.mutate(
        { id: category.id, name: trimmed },
        { onSuccess: onDone }
      )
    } else {
      createCategory.mutate(trimmed, { onSuccess: onDone })
    }
  }

  return (
    <form onSubmit={submit} noValidate className="contents">
      <div className="px-6">
        <Field data-invalid={Boolean(error)}>
          <FieldLabel htmlFor="category-name">Name</FieldLabel>
          <Input
            id="category-name"
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              setError(undefined)
            }}
            maxLength={MAX_NAME_LENGTH}
            placeholder="e.g. Youth Mass"
            aria-invalid={Boolean(error)}
            disabled={isPending}
            autoFocus
          />
          {error && <FieldError>{error}</FieldError>}
        </Field>
      </div>
      <DialogFooter className="border-t px-6">
        <DialogClose
          render={
            <Button variant="outline" disabled={isPending}>
              Cancel
            </Button>
          }
        />
        <Button type="submit" disabled={isPending}>
          {isPending && <Spinner />}
          {category ? "Save" : "Add"}
        </Button>
      </DialogFooter>
    </form>
  )
}
