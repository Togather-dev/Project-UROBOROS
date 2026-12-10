import { useInfiniteQuery } from "@tanstack/react-query"

import { configurationKeys } from "@/features/configuration/hooks/configuration-keys"
import { getFamilies } from "@/features/configuration/services/families.service"

export function useFamilies(search: string) {
  return useInfiniteQuery({
    queryKey: configurationKeys.families(search),
    queryFn: ({ pageParam }) => getFamilies({ page: pageParam, search }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.has_next_page ? lastPage.page + 1 : undefined,
  })
}
