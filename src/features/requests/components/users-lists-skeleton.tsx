import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardAction, CardContent, CardHeader } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const TABLE_HEADERS = ["Name", "Email", "Contact Tel No.", "Action"]

export function UsersCardsSkeleton() {
  return (
    <div
      className="grid gap-3"
      aria-busy="true"
      aria-label="Loading users"
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <Card size="sm" key={index}>
          <CardHeader>
            <Skeleton className="h-4 w-32" />
            <CardAction>
              <Skeleton className="size-7 rounded-full" />
            </CardAction>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Skeleton className="h-3 w-12" />
              <Skeleton className="h-3 w-44 max-w-full" />
            </div>
            <div className="grid gap-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-3 w-28" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export default function UsersListSkeleton() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {TABLE_HEADERS.map((header) => (
            <TableHead
              className="first:rounded-l-xl last:rounded-r-xl"
              key={header}
            >
              {header}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody aria-busy="true" aria-label="Loading users">
        {Array.from({ length: 5 }).map((_, index) => (
          <TableRow key={index}>
            <TableCell>
              <Skeleton className="mx-auto h-3 w-28 rounded-full" />
            </TableCell>
            <TableCell>
              <Skeleton className="mx-auto h-3 w-40 rounded-full" />
            </TableCell>
            <TableCell>
              <Skeleton className="mx-auto h-3 w-24 rounded-full" />
            </TableCell>
            <TableCell>
              <Skeleton className="mx-auto size-6 rounded-full" />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
