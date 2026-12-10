import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export function AnnouncementsFeedSkeleton({ count = 3 }: { count?: number }) {
  return Array.from({ length: count }, (_, index) => (
    <Card
      key={index}
      className="gap-0 border border-brand-outline bg-white py-0 shadow-xs ring-0"
      aria-busy="true"
    >
      <div className="flex items-center gap-3 px-4 pt-4">
        <Skeleton className="size-10 rounded-full" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
      <div className="flex flex-col gap-2 px-4 py-3">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
      <div className="mx-2 grid grid-cols-2 gap-1 border-t border-brand-outline py-1 sm:mx-4">
        <Skeleton className="m-2 h-6" />
        <Skeleton className="m-2 h-6" />
      </div>
    </Card>
  ))
}
