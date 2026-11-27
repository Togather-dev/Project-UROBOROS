import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import Loading from "@/components/Loading";
import useInterObserver from "@/hooks/useInterObserver";
import useManageUsers from "@/hooks/Request/useManageUser";
import { useUpdateUserRole } from "@/hooks/useRolePermissions";
import { useUser } from "@/context/useUser";
import { ALL_ROLES, ROLES } from "@/constants/roles";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Icon } from "@iconify/react";
import { cn, getInitial } from "@/lib/utils";

const capitalise = (value) => value.charAt(0).toUpperCase() + value.slice(1);

const fullName = (user) =>
  `${user.first_name ?? ""} ${user.last_name ?? ""}`.trim() ||
  user.email ||
  "this user";

const UserRoleManager = () => {
  const { userData } = useUser();
  const [roleFilter, setRoleFilter] = useState(ROLES.PARISHIONER);
  // { user, newRole } while the confirmation dialog is open
  const [pending, setPending] = useState(null);

  const { usersQuery } = useManageUsers({ role: roleFilter });
  const {
    data,
    error,
    isLoading,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
  } = usersQuery;
  const { ref } = useInterObserver(fetchNextPage);

  const updateRoleMutation = useUpdateUserRole();

  const users = data?.pages?.flatMap((page) => page?.items ?? []) ?? [];
  const isSelf = pending?.user.id === userData?.id;

  const confirmChange = () => {
    updateRoleMutation.mutate(
      { userId: pending.user.id, role: pending.newRole },
      { onSettled: () => setPending(null) }
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <Select value={roleFilter} onValueChange={setRoleFilter}>
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Filter by role" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Show users with role</SelectLabel>
            {ALL_ROLES.map((role) => (
              <SelectItem key={role} value={role}>
                {capitalise(role)}s
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>

      {isLoading && <Loading />}

      {error && (
        <div className="rounded-xl border border-danger/30 p-4 text-danger">
          Error loading users: {error.message}
        </div>
      )}

      {!isLoading && !error && (
        <div className="no-scrollbar overflow-x-auto">
          <Table className="min-w-[640px]">
            <TableHeader className="bg-primary">
              <TableRow>
                <TableHead className="rounded-l-lg">Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead className="w-48 rounded-r-lg">Role</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={3}
                    className="py-8 text-center text-gray-500"
                  >
                    No users with this role.
                  </TableCell>
                </TableRow>
              )}
              {users.map((user, index) => (
                <TableRow
                  key={user.id}
                  className={cn(
                    index % 2 !== 0 ? "bg-primary bg-opacity-35" : "bg-white"
                  )}
                >
                  <TableCell className="rounded-l-lg capitalize">
                    {fullName(user)}
                    {user.id === userData?.id && (
                      <span className="ml-2 text-xs normal-case text-gray-500">
                        (you)
                      </span>
                    )}
                  </TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell className="rounded-r-lg">
                    <Select
                      value={user.role}
                      disabled={updateRoleMutation.isPending}
                      onValueChange={(newRole) => {
                        if (newRole !== user.role) {
                          setPending({ user, newRole });
                        }
                      }}
                    >
                      <SelectTrigger
                        className="w-40 bg-white"
                        aria-label={`Role for ${fullName(user)}`}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ALL_ROLES.map((role) => (
                          <SelectItem key={role} value={role}>
                            {capitalise(role)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              ))}
              {hasNextPage && (
                <TableRow ref={ref}>
                  <TableCell colSpan={3}>
                    {isFetchingNextPage && (
                      <Skeleton className="h-10 w-full rounded-xl" />
                    )}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      <AlertDialog
        open={!!pending}
        onOpenChange={(open) => {
          if (!open && !updateRoleMutation.isPending) setPending(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Change user role</AlertDialogTitle>
            <AlertDialogDescription>
              Review the change before confirming. The user&apos;s access
              updates immediately.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {pending && (
            <AlertDialogBody className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <Avatar className="h-11 w-11">
                  <AvatarFallback className="bg-primary font-semibold text-accent">
                    {`${getInitial(pending.user.first_name)}${getInitial(
                      pending.user.last_name
                    )}` || "?"}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate font-semibold capitalize text-primary-text">
                    {fullName(pending.user)}
                    {isSelf && (
                      <span className="ml-1 font-normal normal-case text-accent/60">
                        (you)
                      </span>
                    )}
                  </p>
                  {pending.user.email && (
                    <p className="truncate text-xs text-accent/60">
                      {pending.user.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-center gap-4 rounded-xl bg-primary p-4">
                <div className="flex flex-col items-center gap-1.5">
                  <span className="text-2xs font-semibold uppercase tracking-wider text-accent/60">
                    Current
                  </span>
                  <span className="rounded-full border border-primary-outline bg-white px-4 py-1 text-sm font-medium text-accent">
                    {capitalise(pending.user.role)}
                  </span>
                </div>
                <Icon
                  icon="mingcute:arrow-right-line"
                  className="mt-5 h-5 w-5 text-accent/60"
                />
                <div className="flex flex-col items-center gap-1.5">
                  <span className="text-2xs font-semibold uppercase tracking-wider text-accent/60">
                    New
                  </span>
                  <span className="rounded-full bg-accent px-4 py-1 text-sm font-medium text-white">
                    {capitalise(pending.newRole)}
                  </span>
                </div>
              </div>

              {isSelf && (
                <div className="flex items-start gap-2 rounded-xl border border-secondary-accent bg-secondary-accent/60 p-3">
                  <Icon
                    icon="mingcute:warning-line"
                    className="mt-0.5 h-4 w-4 shrink-0 text-danger"
                  />
                  <p className="text-xs text-primary-text">
                    This is your own account. You may lose access to this page
                    and other admin features.
                  </p>
                </div>
              )}
            </AlertDialogBody>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={updateRoleMutation.isPending}>
              Cancel
            </AlertDialogCancel>
            <Button
              variant="primary"
              className="flex-1 rounded-lg"
              onClick={confirmChange}
              disabled={updateRoleMutation.isPending}
            >
              {updateRoleMutation.isPending ? (
                <>
                  <Icon
                    icon="mingcute:loading-3-line"
                    className="h-4 w-4 animate-spin"
                  />
                  Changing...
                </>
              ) : (
                <>
                  <Icon icon="mingcute:user-edit-line" className="h-4 w-4" />
                  Change role
                </>
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default UserRoleManager;
