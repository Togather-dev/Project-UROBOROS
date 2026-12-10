import { Icon } from "@iconify/react"
import type { ReactNode } from "react"
import { Link } from "react-router-dom"

import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { formPaths } from "@/features/ministries/forms/utils/form-paths"

/** A message in place of a forms page: not found, no access, closed… */
export function FormPageNotice({
  ministryId,
  icon,
  title,
  description,
  action,
}: {
  ministryId: string
  icon: string
  title: string
  description?: ReactNode
  /** Replaces the default "Back to forms" button. */
  action?: ReactNode
}) {
  return (
    <Empty className="mx-auto w-full max-w-2xl border border-brand-outline bg-white">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon icon={icon} />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        {description && <EmptyDescription>{description}</EmptyDescription>}
      </EmptyHeader>
      <EmptyContent>
        {action ?? (
          <Button
            variant="outline"
            render={<Link to={formPaths.list(ministryId)} />}
            nativeButton={false}
          >
            Back to forms
          </Button>
        )}
      </EmptyContent>
    </Empty>
  )
}

/** First-load placeholder for the builder and answer pages. */
export function FormPageSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4" aria-busy>
      <Skeleton className="h-32 w-full rounded-2xl" />
      <Skeleton className="h-44 w-full rounded-2xl" />
      <Skeleton className="h-44 w-full rounded-2xl" />
    </div>
  )
}
