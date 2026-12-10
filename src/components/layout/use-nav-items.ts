import { CONFIGURATION_PERMISSIONS } from "@/features/permissions/constants"
import { useCanAny } from "@/features/permissions/hooks/use-permissions"
import { useUser } from "@/hooks/useUser"

export type NavItem = {
  label: string
  to: string
  icon: string
  activeIcon: string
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
  {
    label: "Feedbacks",
    to: "/feedbacks",
    icon: "mingcute:message-3-line",
    activeIcon: "mingcute:message-3-fill",
  },
]

const CONFIGURATION_ITEM: NavItem = {
  label: "Configuration",
  to: "/configuration",
  icon: "mingcute:settings-3-line",
  activeIcon: "mingcute:settings-3-fill",
}

/**
 * Sidebar links for the signed-in user. Configuration shows for admins and
 * for anyone granted one of its permissions.
 */
export function useNavItems(): NavItem[] {
  const { data: profile } = useUser()
  const canConfigure = useCanAny(CONFIGURATION_PERMISSIONS)
  const showConfiguration = profile?.role === "admin" || canConfigure

  return showConfiguration ? [...BASE_ITEMS, CONFIGURATION_ITEM] : BASE_ITEMS
}
