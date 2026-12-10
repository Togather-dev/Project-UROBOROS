import { useState, type FormEvent } from "react"
import { Icon } from "@iconify/react"

import { ConfirmDialog } from "@/components/common/ConfirmDialog"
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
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
  const { data: categories = [], isLoading, isError } = useCategories()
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
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          Categories group events on the calendar.
        </p>
        <Button onClick={openCreate}>
          <Icon icon="mingcute:add-line" />
          Add category
        </Button>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : isError ? (
        <p className="rounded-xl border p-8 text-center text-sm text-destructive">
          Unable to load categories.
        </p>
      ) : categories.length === 0 ? (
        <Empty className="border">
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
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="rounded-l-xl">Name</TableHead>
              <TableHead>Created by</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="w-12 rounded-r-xl">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((category) => (
              <TableRow key={category.id}>
                <TableCell className="rounded-l-xl font-medium text-primary">
                  {category.name}
                </TableCell>
                <TableCell>{fullName(category.creator, "Unknown")}</TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDateTime(category.created_at)}
                </TableCell>
                <TableCell className="rounded-r-xl">
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          aria-label={`Actions for ${category.name}`}
                        />
                      }
                    >
                      <Icon icon="mingcute:more-2-fill" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => {
                          setEditing(category)
                          setFormOpen(true)
                        }}
                      >
                        <Icon icon="mingcute:edit-2-line" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        variant="destructive"
                        onClick={() => setDeleting(category)}
                      >
                        <Icon icon="mingcute:delete-2-line" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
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
