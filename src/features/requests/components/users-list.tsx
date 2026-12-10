import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import UsersListSkeleton, {
  UsersCardsSkeleton,
} from "@/features/requests/components/users-lists-skeleton"
import { useUsers } from "@/features/requests/hooks/use-users"
import type { UserRole } from "@/features/requests/types/users.types"
import { getUserName } from "@/features/requests/utils"
import { useMediaQuery } from "@/hooks/use-media-query"
import { Icon } from "@iconify/react"

const TABLE_HEADERS = ["Name", "Email", "Contact Tel No.", "Action"]

interface UsersListProps {
  role: UserRole
}

export default function UsersList({ role }: UsersListProps) {
  const { data: users = [], isLoading, isError } = useUsers(role)
  const isTabletOrDesktop = useMediaQuery("(min-width: 768px)")

  if (isLoading) {
    return isTabletOrDesktop ? <UsersListSkeleton /> : <UsersCardsSkeleton />
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-border p-8 text-center text-destructive">
        Unable to load users.
      </div>
    )
  }

  if (users.length === 0) {
    return (
      <div className="rounded-xl border border-border p-8 text-center text-muted-foreground">
        No users found for this role.
      </div>
    )
  }

  if (!isTabletOrDesktop) {
    return (
      <div className="grid gap-3">
        {users.map((user) => {
          const userName = getUserName(user)

          return (
            <Card size="sm" key={user.id}>
              <CardHeader>
                <CardTitle>{userName}</CardTitle>
                <CardAction>
                  <Button
                    aria-label={`Open actions for ${userName}`}
                    variant="ghost"
                    size="icon-xs"
                  >
                    <Icon icon="mingcute:more-2-fill" aria-hidden="true" />
                  </Button>
                </CardAction>
              </CardHeader>
              <CardContent className="grid gap-2">
                <div className="grid gap-0.5">
                  <span className="text-xs font-medium text-muted-foreground">
                    Email
                  </span>
                  <span className="break-all text-xs text-primary">{user.email}</span>
                </div>
                <div className="grid gap-1">
                  <span className="text-xs font-medium text-muted-foreground">
                    Contact Tel No.
                  </span>
                  <span className="text-xs text-primary">{user.mobile_number ?? "Not provided"}</span>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    )
  }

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
      <TableBody>
        {users.map((user) => {
          const userName = getUserName(user)

          return (
            <TableRow key={user.id}>
              <TableCell className="rounded-l-xl">{userName}</TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>{user.mobile_number ?? "Not provided"}</TableCell>
              <TableCell className="rounded-r-xl">
                <Button
                  aria-label={`Open actions for ${userName}`}
                  variant="ghost"
                  size="icon-xs"
                >
                  <Icon icon="mingcute:more-2-fill" aria-hidden="true" />
                </Button>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
