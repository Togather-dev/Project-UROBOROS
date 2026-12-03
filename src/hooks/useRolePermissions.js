import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "@/hooks/use-toast";
import { ALL_ROLES } from "@/constants/roles";
import {
  getPermissionAuditLogs,
  getRolePermissions,
  getUserDirectory,
  updateRolePermissions,
  updateUserRole,
  USER_DIRECTORY_PAGE_SIZE,
} from "@/services/roleService";
import { MY_PERMISSIONS_QUERY_KEY } from "@/hooks/usePermission";

const ROLE_PERMISSIONS_KEY = "role-permissions";
const AUDIT_LOGS_KEY = "permission-audit-logs";
const USER_DIRECTORY_KEY = "user-directory";

/**
 * The users with one role, a page of 20 at a time (zero-based pages). There's
 * another page while fewer rows than the server-reported total are loaded.
 */
export const useUserDirectory = (role) =>
  useInfiniteQuery({
    queryKey: [USER_DIRECTORY_KEY, role],
    queryFn: ({ pageParam }) => getUserDirectory({ role, page: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) =>
      allPages.length * USER_DIRECTORY_PAGE_SIZE < lastPage.total
        ? allPages.length
        : undefined,
  });

// The one permission the database never lets anyone toggle, whatever
// `is_configurable` says, so it can't be used to lock every admin out.
export const PROTECTED_PERMISSION_KEY = "configuration.manage_permissions";

// Display order of permissions within their module; the same order as the
// mobile app's Configuration screen. Keys not listed here follow the listed
// ones in their module, alphabetically.
const PERMISSION_ORDER = [
  "administration.view_families",
  "administration.manage_feedback",
  "configuration.manage_roles",
  "configuration.manage_permissions",
  "announcements.create",
  "announcements.moderate_comments",
  "announcements.delete",
  "announcements.update",
];

const permissionRank = (key) => {
  const index = PERMISSION_ORDER.indexOf(key);
  return index === -1 ? PERMISSION_ORDER.length : index;
};

/** Sorts one module's permissions into display order (returns a new array). */
export const sortPermissions = (permissions) =>
  [...permissions].sort(
    (a, b) =>
      permissionRank(a.key) - permissionRank(b.key) || a.key.localeCompare(b.key)
  );

export const isPermissionLocked = (permission) =>
  !permission.is_configurable || permission.key === PROTECTED_PERMISSION_KEY;

/**
 * Loads every role's permissions and merges them into one matrix:
 * modules → permissions → `byRole` enabled flags.
 */
export const useRolePermissionsMatrix = () => {
  const results = useQueries({
    queries: ALL_ROLES.map((role) => ({
      queryKey: [ROLE_PERMISSIONS_KEY, role],
      queryFn: () => getRolePermissions(role),
    })),
  });

  const isLoading = results.some((result) => result.isLoading);
  const error = results.find((result) => result.error)?.error ?? null;

  // 25 permissions x 4 roles: cheap enough to rebuild every render.
  const buildModules = () => {
    if (isLoading || error) return [];

    const byKey = new Map();

    results.forEach((result, index) => {
      const role = ALL_ROLES[index];

      (result.data ?? []).forEach((row) => {
        if (!byKey.has(row.permission_key)) {
          byKey.set(row.permission_key, {
            key: row.permission_key,
            module: row.module,
            name: row.name,
            description: row.description,
            is_configurable: row.is_configurable,
            byRole: {},
          });
        }
        byKey.get(row.permission_key).byRole[role] = row.is_enabled;
      });
    });

    const grouped = new Map();
    byKey.forEach((permission) => {
      if (!grouped.has(permission.module)) grouped.set(permission.module, []);
      grouped.get(permission.module).push(permission);
    });

    return [...grouped.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([module, permissions]) => ({
        module,
        permissions: sortPermissions(permissions),
      }));
  };

  return { modules: buildModules(), isLoading, error };
};

/**
 * Saves a draft of `{ [role]: { [permissionKey]: boolean } }`.
 *
 * Each role is a separate `update_role_permissions` call, so each role
 * commits on its own; they run one after another and stop at the first
 * failure, and the error names which roles were already saved.
 */
export const useSaveRolePermissions = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (draft) => {
      const saved = [];
      let changed = 0;

      for (const [role, changes] of Object.entries(draft)) {
        if (Object.keys(changes).length === 0) continue;

        try {
          changed += await updateRolePermissions({ role, changes });
          saved.push(role);
        } catch (error) {
          const prefix = saved.length
            ? `Saved ${saved.join(", ")}, but ${role} failed: `
            : `${role} failed: `;
          throw new Error(`${prefix}${error.message}`);
        }
      }

      return { changed, roles: saved };
    },
    onSuccess: ({ changed }) => {
      toast({
        title: "Permissions saved",
        description:
          changed === 1
            ? "1 permission was updated."
            : `${changed} permissions were updated.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Error saving permissions",
        description: error.message,
        variant: "destructive",
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [ROLE_PERMISSIONS_KEY] });
      queryClient.invalidateQueries({ queryKey: [AUDIT_LOGS_KEY] });
      queryClient.invalidateQueries({ queryKey: MY_PERMISSIONS_QUERY_KEY });
    },
  });
};

/** One page (zero-based) of the permission change history. */
export const usePermissionAuditLogs = ({ page, pageSize }) =>
  useQuery({
    queryKey: [AUDIT_LOGS_KEY, page, pageSize],
    queryFn: () => getPermissionAuditLogs({ page, pageSize }),
    placeholderData: keepPreviousData,
  });

/** Changes one user's role through `update_user_role`. */
export const useUpdateUserRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateUserRole,
    onSuccess: (changed) => {
      toast(
        changed
          ? { title: "Role updated", description: "The user's role was changed." }
          : { title: "No change", description: "The user already has that role." }
      );
    },
    onError: (error) => {
      toast({
        title: "Error updating role",
        description: error.message,
        variant: "destructive",
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [USER_DIRECTORY_KEY] });
      queryClient.invalidateQueries({ queryKey: ["user"] });
      queryClient.invalidateQueries({ queryKey: MY_PERMISSIONS_QUERY_KEY });
    },
  });
};
