import { useCallback, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getMyPermissions } from "@/services/roleService";
import { useUser } from "@/context/useUser";

export const MY_PERMISSIONS_QUERY_KEY = ["my-permissions"];

/**
 * Permission keys enabled for the signed-in user, from `get_my_permissions`.
 *
 * The database is the real gate; use this only to decide what the UI shows.
 * The cache is dropped on logout because `UserContext.logout` clears the
 * whole query client.
 *
 * @example
 * const { can } = usePermission();
 * if (can("events.create")) { ... }
 */
const usePermission = () => {
  const { userData } = useUser();

  const { data, isLoading, error } = useQuery({
    queryKey: [...MY_PERMISSIONS_QUERY_KEY, userData?.id],
    queryFn: getMyPermissions,
    enabled: !!userData?.id,
    staleTime: 5 * 60 * 1000,
  });

  const permissions = useMemo(() => new Set(data ?? []), [data]);

  const can = useCallback((key) => permissions.has(key), [permissions]);

  const canAny = useCallback(
    (keys) => keys.some((key) => permissions.has(key)),
    [permissions]
  );

  return {
    permissions,
    can,
    canAny,
    // Treat "no user yet" as loading so callers don't flash an access-denied state.
    isLoading: isLoading || !userData?.id,
    error,
  };
};

export default usePermission;
