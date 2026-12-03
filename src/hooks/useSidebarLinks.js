import { useMemo } from "react";
import { useUser } from "@/context/useUser";
import usePermission from "@/hooks/usePermission";
import {
  CONFIGURATION_LINK,
  CONFIGURATION_PERMISSIONS,
  SIDEBAR_LINKS,
} from "@/constants/sidebarLinks";

/**
 * The navigation links for the signed-in user. Admins get Configuration from
 * `SIDEBAR_LINKS`. Other roles get it once they hold a permission for one of
 * its tabs, like the mobile app's Profile › Management rows. Shared by the
 * desktop sidebar and the mobile navigation so the two can't drift.
 */
const useSidebarLinks = () => {
  const { userData } = useUser();
  const { canAny } = usePermission();
  const role = userData?.role;

  return useMemo(() => {
    const base = SIDEBAR_LINKS[role] ?? [];
    if (base.includes(CONFIGURATION_LINK)) return base;
    return canAny(CONFIGURATION_PERMISSIONS)
      ? [...base, CONFIGURATION_LINK]
      : base;
  }, [role, canAny]);
};

export default useSidebarLinks;
