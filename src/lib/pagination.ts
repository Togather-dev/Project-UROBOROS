/** Zero-based page index -> inclusive Supabase `.range(from, to)` pair. */
export function getPageRange(page: number, pageSize: number) {
  const from = page * pageSize
  return { from, to: from + pageSize - 1 }
}

/**
 * `getNextPageParam` for `useInfiniteQuery` over `.range()` pages: the next
 * zero-based index, or `undefined` once a page comes back short.
 */
export function getNextPageParam<T>(pageSize: number) {
  return (lastPage: T[], allPages: T[][]) =>
    lastPage.length === pageSize ? allPages.length : undefined
}
