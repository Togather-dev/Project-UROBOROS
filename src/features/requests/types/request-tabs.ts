import type { UserRole } from "@/features/requests/types/users.types"

export type RequestTab = "users" | "families" | "categories" | "licenses"

export interface RequestsTabsProps {
  activeTab: RequestTab
  onActiveTabChange: (tab: RequestTab) => void
  selectedRole: UserRole
  onSelectedRoleChange: (role: UserRole) => void
}
