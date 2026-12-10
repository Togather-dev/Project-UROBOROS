import { Card, CardAction, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export default function FeedbackListSkeleton() {
  return (
    <div className="grid gap-4" aria-busy="true" aria-label="Loading feedbacks">
      {Array.from({ length: 3 }).map((_, index) => (
        <Card key={index}>
          <CardHeader>
            <Skeleton className="h-5 w-56 max-w-[75%]" />
            <Skeleton className="mt-1 h-3 w-72 max-w-[80%]" />
            <CardAction>
              <Skeleton className="h-6 w-20 rounded-full" />
            </CardAction>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-5/6" />
            </div>
            {index === 0 && (
              <div className="flex gap-2 border-t pt-4">
                <Skeleton className="h-24 w-32" />
                <Skeleton className="h-24 w-32" />
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
