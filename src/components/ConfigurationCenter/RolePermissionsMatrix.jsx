import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Icon } from "@iconify/react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import Loading from "@/components/Loading";
import { cn } from "@/lib/utils";
import { ALL_ROLES, ROLES } from "@/constants/roles";
import {
  isPermissionLocked,
  useRolePermissionsMatrix,
  useSaveRolePermissions,
} from "@/hooks/useRolePermissions";

// Turning this off for admins leaves nobody able to change user roles.
const MANAGE_ROLES_KEY = "configuration.manage_roles";

const formatLabel = (value) =>
  value.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());

const countChanges = (draft) =>
  Object.values(draft).reduce(
    (total, changes) => total + Object.keys(changes).length,
    0
  );

const RolePermissionsMatrix = ({ footer = null }) => {
  const { modules, isLoading, error } = useRolePermissionsMatrix();
  const saveMutation = useSaveRolePermissions();

  // Only cells that differ from the server: { [role]: { [key]: boolean } }
  const [draft, setDraft] = useState({});
  const [confirmOpen, setConfirmOpen] = useState(false);

  const changeCount = countChanges(draft);
  // Toggling a cell back can leave an empty change set behind for a role.
  const dirtyRoles = Object.keys(draft).filter(
    (role) => Object.keys(draft[role]).length > 0
  );

  // Warn before leaving the page with unsaved changes.
  useEffect(() => {
    if (changeCount === 0) return undefined;

    const onBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [changeCount]);

  const toggle = (permission, role, checked) => {
    setDraft((previous) => {
      const roleChanges = { ...(previous[role] ?? {}) };

      if (checked === permission.byRole[role]) {
        delete roleChanges[permission.key];
      } else {
        roleChanges[permission.key] = checked;
      }

      return { ...previous, [role]: roleChanges };
    });
  };

  const valueFor = (permission, role) =>
    draft[role]?.[permission.key] ?? permission.byRole[role] ?? false;

  const save = () => {
    saveMutation.mutate(draft, {
      onSuccess: () => setDraft({}),
      onSettled: () => setConfirmOpen(false),
    });
  };

  const onSaveClick = () => {
    if (draft[ROLES.ADMIN]?.[MANAGE_ROLES_KEY] === false) {
      setConfirmOpen(true);
      return;
    }
    save();
  };

  if (isLoading) return <Loading />;

  if (error) {
    return (
      <div className="rounded-xl border border-danger/30 p-4 text-danger">
        Error loading permissions: {error.message}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="no-scrollbar overflow-x-auto">
        <Table className="min-w-[640px]">
          <TableHeader className="bg-primary">
            <TableRow>
              <TableHead className="rounded-l-lg">Permission</TableHead>
              {ALL_ROLES.map((role, index) => (
                <TableHead
                  key={role}
                  className={cn(
                    "w-28 text-center",
                    index === ALL_ROLES.length - 1 && "rounded-r-lg"
                  )}
                >
                  {formatLabel(role)}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {modules.map(({ module, permissions }, moduleIndex) => [
              <TableRow key={`module-${module}`} className="hover:bg-transparent">
                <TableCell
                  colSpan={ALL_ROLES.length + 1}
                  className="pb-1 pt-5 text-sm font-bold text-accent"
                >
                  {moduleIndex > 0 && <Separator className="mb-4" />}
                  {formatLabel(module)}
                </TableCell>
              </TableRow>,
              ...permissions.map((permission, rowIndex) => {
                const locked = isPermissionLocked(permission);

                return (
                  <TableRow
                    key={permission.key}
                    className={cn(
                      rowIndex % 2 !== 0
                        ? "bg-primary bg-opacity-35"
                        : "bg-white"
                    )}
                  >
                    <TableCell className="rounded-l-lg">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{permission.name}</span>
                        {locked && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span
                                aria-label="Protected permission"
                                className="text-accent/60"
                              >
                                <Icon icon="mingcute:lock-line" />
                              </span>
                            </TooltipTrigger>
                            <TooltipContent>
                              This permission is protected and can&apos;t be
                              changed.
                            </TooltipContent>
                          </Tooltip>
                        )}
                      </div>
                      {permission.description && (
                        <p className="mt-0.5 max-w-md text-xs text-gray-500">
                          {permission.description}
                        </p>
                      )}
                    </TableCell>
                    {ALL_ROLES.map((role, index) => (
                      <TableCell
                        key={role}
                        className={cn(
                          "text-center",
                          index === ALL_ROLES.length - 1 && "rounded-r-lg"
                        )}
                      >
                        <div className="inline-flex p-1.5">
                          <Checkbox
                            checked={valueFor(permission, role)}
                            disabled={locked || saveMutation.isPending}
                            onCheckedChange={(checked) =>
                              toggle(permission, role, checked === true)
                            }
                            aria-label={`${permission.name} for ${role}`}
                          />
                        </div>
                      </TableCell>
                    ))}
                  </TableRow>
                );
              }),
            ])}
          </TableBody>
        </Table>
      </div>

      {footer}

      {changeCount > 0 && (
        <div className="sticky bottom-0 z-10 flex items-center gap-3 rounded-t-2xl bg-white px-4 py-3 shadow-[0_-2px_8px_rgba(0,0,0,0.06)] duration-200 animate-in fade-in slide-in-from-bottom-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
              <span className="text-sm font-semibold text-primary-text">
                {`${changeCount} unsaved change${changeCount === 1 ? "" : "s"}`}
              </span>
            </div>
            <p className="truncate text-xs text-gray-500">
              {dirtyRoles.length === 1
                ? `For ${formatLabel(dirtyRoles[0])}`
                : dirtyRoles.map(formatLabel).join(", ")}
            </p>
          </div>
          <Button
            variant="ghost"
            className="h-9 rounded-full px-4 text-primary-text"
            disabled={saveMutation.isPending}
            onClick={() => setDraft({})}
          >
            <Icon icon="mingcute:back-2-line" className="h-4 w-4" />
            Discard
          </Button>
          <Button
            variant="primary"
            className="h-9 rounded-full px-4 shadow-sm hover:bg-accent/90"
            disabled={saveMutation.isPending}
            onClick={onSaveClick}
          >
            {saveMutation.isPending ? (
              <>
                <Icon
                  icon="mingcute:loading-3-line"
                  className="h-4 w-4 animate-spin"
                />
                Saving...
              </>
            ) : (
              <>
                <Icon icon="mingcute:check-line" className="h-4 w-4" />
                Save changes
              </>
            )}
          </Button>
        </div>
      )}

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove role management from admins?</AlertDialogTitle>
            <AlertDialogDescription>
              You are turning off &quot;Manage user roles&quot; for the Admin
              role. Admins, including you, will no longer be able to change
              anyone&apos;s role until it is turned back on.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={saveMutation.isPending}>
              Cancel
            </AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={save}
              disabled={saveMutation.isPending}
            >
              {saveMutation.isPending ? "Saving..." : "Save anyway"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

RolePermissionsMatrix.propTypes = {
  footer: PropTypes.node,
};

export default RolePermissionsMatrix;
