import type { ReactNode } from "react"
import { Icon } from "@iconify/react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"

interface TabToolbarProps {
  search?: {
    value: string
    onChange: (value: string) => void
    placeholder: string
    label: string
  }
  /** Filters beside the search box. */
  children?: ReactNode
  /** e.g. "12 users", pushed to the end. */
  count?: string
}

/** Search, filters and a result count above a tab's list. */
export function TabToolbar({ search, children, count }: TabToolbarProps) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      {search && (
        <InputGroup className="h-10 rounded-full bg-white sm:max-w-xs">
          <InputGroupAddon>
            <Icon icon="mingcute:search-line" />
          </InputGroupAddon>
          <InputGroupInput
            value={search.value}
            onChange={(event) => search.onChange(event.target.value)}
            placeholder={search.placeholder}
            aria-label={search.label}
          />
        </InputGroup>
      )}
      {children}
      {count && (
        <p
          className="text-sm text-muted-foreground sm:ml-auto"
          aria-live="polite"
        >
          {count}
        </p>
      )}
    </div>
  )
}
