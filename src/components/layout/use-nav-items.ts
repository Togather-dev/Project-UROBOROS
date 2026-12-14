import {
  CONFIGURATION_PERMISSIONS,
  PERMISSIONS,
} from "@/features/permissions/constants"
import {
  useCanAny,
  useHasPermission,
} from "@/features/permissions/hooks/use-permissions"
import { useUser } from "@/hooks/useUser"

export type NavItem = {
  label: string
  to: string
  icon: string
  activeIcon: string
}

const DASHBOARD_ITEM: NavItem = {
  label: "Dashboard",
  to: "/dashboard",
  icon: "mingcute:home-4-line",
  activeIcon: "mingcute:home-4-fill",
}

const BASE_ITEMS: NavItem[] = [
  {
    label: "Announcements",
    to: "/announcements",
    icon: "mingcute:announcement-line",
    activeIcon: "mingcute:announcement-fill",
  },
  {
    label: "Ministries",
    to: "/ministries",
    icon: "mingcute:church-line",
    activeIcon: "mingcute:church-fill",
  },
  {
    label: "Events",
    to: "/events",
    icon: "mingcute:calendar-2-line",
    activeIcon: "mingcute:calendar-2-fill",
  },
]

const CONFIGURATION_ITEM: NavItem = {
  label: "Configuration",
  to: "/configuration",
  icon: "mingcute:settings-3-line",
  activeIcon: "mingcute:settings-3-fill",
}

/**
 * Sidebar links for the signed-in user. Dashboard leads for holders of
 * `dashboard.view`. Configuration shows for admins and for anyone granted one
 * of its permissions. Profile isn't listed: it opens from the avatar menu at
 * the foot of the sidebar.
 */
export function useNavItems(): NavItem[] {
  const { data: profile } = useUser()
  const canViewDashboard = useHasPermission(PERMISSIONS.viewDashboard)
  const canConfigure = useCanAny(CONFIGURATION_PERMISSIONS)
  const showConfiguration = profile?.role === "admin" || canConfigure

  return [
    ...(canViewDashboard ? [DASHBOARD_ITEM] : []),
    ...BASE_ITEMS,
    ...(showConfiguration ? [CONFIGURATION_ITEM] : []),
  ]
}
