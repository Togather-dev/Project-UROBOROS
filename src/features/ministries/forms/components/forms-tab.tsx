import { useState } from "react"
import { Icon } from "@iconify/react"
import { Link, useNavigate } from "react-router-dom"

import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/components/ui/toast"
import {
  FormCard,
  type FormAction,
} from "@/features/ministries/forms/components/form-card"
import { ShareFormDialog } from "@/features/ministries/forms/components/share-form-dialog"
import { useFormsAccess } from "@/features/ministries/forms/hooks/use-forms-access"
import {
  useDeleteForm,
  useMinistryForms,
  useSetFormStatus,
} from "@/features/ministries/forms/hooks/use-forms"
import type {
  FormsFilter,
  MinistryForm,
} from "@/features/ministries/forms/types/form.types"
import {
  canManageForm,
  getQuestionCount,
} from "@/features/ministries/forms/utils/form.utils"
import { formPaths } from "@/features/ministries/forms/utils/form-paths"
import { useDebounce } from "@/hooks/use-debounce"
import { useInView } from "@/hooks/use-in-view"

const FILTERS: { value: FormsFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "closed", label: "Closed" },
]

type Pending = { action: "publish" | "close" | "delete"; form: MinistryForm }

interface FormsTabProps {
  ministryId: string
  ministryName: string
}

/** A ministry's forms: answer them, or (for their managers) run them. */
export function FormsTab({ ministryId, ministryName }: FormsTabProps) {
  const navigate = useNavigate()
  const access = useFormsAccess(ministryId)
  const [filter, setFilter] = useState<FormsFilter>("all")
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebounce(search.trim(), 300)
  // Members only see open and closed forms, so filtering means little to them.
  const activeFilter = access.canCreate ? filter : "all"

  const forms = useMinistryForms(ministryId, activeFilter, debouncedSearch)
  const rows = forms.data?.pages.flat() ?? []
  const sentinelRef = useInView<HTMLDivElement>(() => forms.fetchNextPage(), {
    enabled: forms.hasNextPage && !forms.isFetchingNextPage,
  })

  const [pending, setPending] = useState<Pending | null>(null)
  const [sharing, setSharing] = useState<MinistryForm | null>(null)
  const setStatus = useSetFormStatus()
  const remove = useDeleteForm()

  const onAction = (action: FormAction, form: MinistryForm) => {
    switch (action) {
      case "edit":
        return navigate(formPaths.edit(ministryId, form.id))
      case "responses":
        return navigate(formPaths.responses(ministryId, form.id))
      case "share":
        return setSharing(form)
      case "publish":
        if (getQuestionCount(form) === 0) {
          toast.add({
            title: "Add at least one question before publishing",
            type: "info",
          })
          return
        }
        return setPending({ action, form })
      default:
        return setPending({ action, form })
    }
  }

  const confirmPending = () => {
    if (!pending) return
    const done = { onSuccess: () => setPending(null) }
    if (pending.action === "delete") remove.mutate(pending.form.id, done)
    else
      setStatus.mutate(
        {
          formId: pending.form.id,
          status: pending.action === "publish" ? "open" : "closed",
        },
        done
      )
  }

  const searching = Boolean(debouncedSearch)

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <InputGroup className="h-10 rounded-full bg-white sm:flex-1">
          <InputGroupAddon>
            <Icon icon="mingcute:search-line" />
          </InputGroupAddon>
          <InputGroupInput
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search forms"
            aria-label="Search forms by title"
          />
        </InputGroup>
        {access.canCreate && (
          <Button
            render={<Link to={formPaths.create(ministryId)} />}
            nativeButton={false}
          >
            <Icon icon="mingcute:add-line" />
            Create form
          </Button>
        )}
      </div>

      {access.canCreate && (
        <Tabs
          value={filter}
          onValueChange={(value) => setFilter(value as FormsFilter)}
        >
          <TabsList className="group-data-horizontal/tabs:h-9">
            {FILTERS.map((item) => (
              <TabsTrigger key={item.value} value={item.value} className="px-4">
                {item.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      )}

      {forms.isPending ? (
        <ul className="flex flex-col gap-2" aria-busy="true">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-[4.75rem] w-full rounded-xl" />
          ))}
        </ul>
      ) : forms.isError && rows.length === 0 ? (
        <Empty className="border border-brand-outline bg-white">
          <EmptyHeader>
            <EmptyTitle>Couldn't load forms</EmptyTitle>
            <EmptyDescription>
              Check your connection and try again.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={() => forms.refetch()}>
              Try again
            </Button>
          </EmptyContent>
        </Empty>
      ) : rows.length === 0 ? (
        <Empty className="border border-brand-outline bg-white">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Icon icon="mingcute:file-list-2-line" />
            </EmptyMedia>
            <EmptyTitle>
              {searching ? "No forms match your search" : "No forms yet"}
            </EmptyTitle>
            {!searching && (
              <EmptyDescription>
                {access.canCreate
                  ? `Create a form to collect sign-ups, feedback or details from ${ministryName}.`
                  : "Forms shared with your groups will appear here."}
              </EmptyDescription>
            )}
          </EmptyHeader>
          {!searching && access.canCreate && (
            <EmptyContent>
              <Button
                variant="outline"
                render={<Link to={formPaths.create(ministryId)} />}
                nativeButton={false}
              >
                <Icon icon="mingcute:add-line" />
                Create form
              </Button>
            </EmptyContent>
          )}
        </Empty>
      ) : (
        <>
          <ul className="flex flex-col gap-2">
            {rows.map((form) => (
              <FormCard
                key={form.id}
                form={form}
                ministryId={ministryId}
                canManage={canManageForm(form, access)}
                onAction={onAction}
              />
            ))}
          </ul>
          <div ref={sentinelRef} className="flex justify-center py-2">
            {forms.isFetchingNextPage && <Spinner />}
          </div>
        </>
      )}

      <ShareFormDialog
        form={sharing}
        ministryId={ministryId}
        ministryName={ministryName}
        access={access}
        onOpenChange={(open) => !open && setSharing(null)}
      />

      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(open) => !open && setPending(null)}
        title={
          pending?.action === "delete"
            ? "Delete form?"
            : pending?.action === "close"
              ? "Close form?"
              : pending?.form.status === "closed"
                ? "Reopen form?"
                : "Publish form?"
        }
        description={
          pending?.action === "delete"
            ? `This removes “${pending.form.title}” and all of its responses. This can't be undone.`
            : pending?.action === "close"
              ? "Members will no longer be able to answer it."
              : "Members will be able to see and answer it."
        }
        confirmText={
          pending?.action === "delete"
            ? "Delete form"
            : pending?.action === "close"
              ? "Close form"
              : pending?.form.status === "closed"
                ? "Reopen"
                : "Publish"
        }
        destructive={
          pending?.action === "delete" || pending?.action === "close"
        }
        isPending={remove.isPending || setStatus.isPending}
        onConfirm={confirmPending}
      />
    </div>
  )
}
