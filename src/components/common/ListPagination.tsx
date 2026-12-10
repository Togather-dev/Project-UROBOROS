import type { MouseEvent } from "react"

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { cn } from "@/lib/utils"

interface ListPaginationProps {
  /** Zero-based. */
  page: number
  pageCount: number
  onPageChange: (page: number) => void
  className?: string
}

/** Page numbers around the current page, with ellipses for the gaps. */
function visiblePages(page: number, pageCount: number) {
  const pages = new Set([0, pageCount - 1, page - 1, page, page + 1])
  const sorted = [...pages]
    .filter((p) => p >= 0 && p < pageCount)
    .sort((a, b) => a - b)

  const result: (number | "gap")[] = []
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push("gap")
    result.push(p)
  })
  return result
}

export function ListPagination({
  page,
  pageCount,
  onPageChange,
  className,
}: ListPaginationProps) {
  if (pageCount <= 1) return null

  const go = (target: number) => (event: MouseEvent) => {
    event.preventDefault()
    if (target >= 0 && target < pageCount && target !== page) {
      onPageChange(target)
    }
  }
  const disabledClass = "pointer-events-none opacity-50"

  return (
    <Pagination className={className}>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href="#"
            onClick={go(page - 1)}
            aria-disabled={page === 0}
            className={cn(page === 0 && disabledClass)}
          />
        </PaginationItem>
        {visiblePages(page, pageCount).map((item, index) =>
          item === "gap" ? (
            <PaginationItem key={`gap-${index}`}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={item}>
              <PaginationLink
                href="#"
                isActive={item === page}
                onClick={go(item)}
              >
                {item + 1}
              </PaginationLink>
            </PaginationItem>
          )
        )}
        <PaginationItem>
          <PaginationNext
            href="#"
            onClick={go(page + 1)}
            aria-disabled={page >= pageCount - 1}
            className={cn(page >= pageCount - 1 && disabledClass)}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
