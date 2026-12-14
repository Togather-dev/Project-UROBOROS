import type { ComponentType } from "react"
import { Icon } from "@iconify/react"
import { useSearchParams } from "react-router-dom"

import PageLayout from "@/components/layout/page-layout"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CategoriesTab } from "@/features/configuration/components/categories-tab"
import { FamiliesTab } from "@/features/configuration/components/families-tab"
import { RolePermissionsTab } from "@/features/configuration/components/role-permissions-tab"
import { UsersTab } from "@/features/configuration/components/users-tab"
import type { ConfigurationTab } from "@/features/configuration/types/configuration.types"
import {
  PERMISSIONS,
  type PermissionKey,
} from "@/features/permissions/constants"
import { usePermissionChecker } from "@/features/permissions/hooks/use-permissions"
import { useUser } from "@/hooks/useUser"

type TabDefinition = {
  value: ConfigurationTab
  label: string
  icon: string
  Component: ComponentType
} & (
  | { /** Any one of these opens the tab. */ permissions: PermissionKey[] }
  | { adminOnly: true }
)

const TABS: TabDefinition[] = [
  {
    value: "permissions",
    label: "Role Permissions",
    icon: "mingcute:shield-line",
    permissions: [PERMISSIONS.managePermissions],
    Component: RolePermissionsTab,
  },
  {
    value: "users",
    label: "Users",
    icon: "mingcute:group-line",
    // Roles need manage_roles; a user's own permissions need manage_permissions.
    permissions: [PERMISSIONS.manageRoles, PERMISSIONS.managePermissions],
    Component: UsersTab,
  },
  {
    value: "families",
    label: "Families",
    icon: "mingcute:home-4-line",
    permissions: [PERMISSIONS.viewFamilies],
    Component: FamiliesTab,
  },
  {
    value: "categories",
    label: "Categories",
    icon: "mingcute:tag-line",
    adminOnly: true,
    Component: CategoriesTab,
  },
]

export default function ConfigurationPage() {
  const { data: profile, isLoading: isProfileLoading } = useUser()
  const { can, isLoading: isPermissionsLoading } = usePermissionChecker()
  // In the URL so Profile's Management rows can open a given tab.
  const [searchParams, setSearchParams] = useSearchParams()
  const selected = searchParams.get("tab")
  const setSelected = (tab: ConfigurationTab) =>
    setSearchParams(
      (params) => {
        params.set("tab", tab)
        return params
      },
      { replace: true }
    )

  const isAdmin = profile?.role === "admin"
  const visibleTabs = TABS.filter((tab) =>
    "adminOnly" in tab ? isAdmin : tab.permissions.some(can)
  )
  // Falls back to the first tab if the selected one was revoked meanwhile.
  const active =
    visibleTabs.find((tab) => tab.value === selected) ?? visibleTabs[0]

  return (
    <PageLayout
      title="Configuration"
      description="Manage roles, permissions and parish records."
    >
      <div className="mx-auto flex w-full max-w-5xl flex-col">
        {isProfileLoading || isPermissionsLoading ? (
          <div className="flex flex-col gap-6">
            <Skeleton className="h-10 w-full max-w-md rounded-full" />
            <Skeleton className="h-64 w-full rounded-2xl" />
          </div>
        ) : !active ? (
          <Empty className="border border-brand-outline bg-white">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Icon icon="mingcute:lock-line" />
              </EmptyMedia>
              <EmptyTitle>No access</EmptyTitle>
              <EmptyDescription>
                You don't have permission to view Configuration. Ask an admin if
                you need access.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <Tabs
            value={active.value}
            onValueChange={(value) => setSelected(value as ConfigurationTab)}
            className="gap-6"
          >
            {/* Scrolls sideways on narrow screens rather than wrapping. */}
            <div className="-mx-4 [scrollbar-width:none] overflow-x-auto px-4 md:mx-0 md:px-0">
              <TabsList className="bg-white group-data-horizontal/tabs:h-11">
                {visibleTabs.map((tab) => (
                  <TabsTrigger
                    key={tab.value}
                    value={tab.value}
                    className="px-3.5"
                  >
                    <Icon icon={tab.icon} aria-hidden="true" />
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>
            {visibleTabs.map(({ value, Component }) => (
              <TabsContent key={value} value={value}>
                <Component />
              </TabsContent>
            ))}
          </Tabs>
        )}
      </div>
    </PageLayout>
  )
}
