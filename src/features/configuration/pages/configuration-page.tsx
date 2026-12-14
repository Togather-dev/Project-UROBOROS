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
  Component: ComponentType
} & ({ permission: PermissionKey } | { adminOnly: true })

const TABS: TabDefinition[] = [
  {
    value: "permissions",
    label: "Role Permissions",
    permission: PERMISSIONS.managePermissions,
    Component: RolePermissionsTab,
  },
  {
    value: "users",
    label: "Users",
    permission: PERMISSIONS.manageRoles,
    Component: UsersTab,
  },
  {
    value: "families",
    label: "Families",
    permission: PERMISSIONS.viewFamilies,
    Component: FamiliesTab,
  },
  {
    value: "categories",
    label: "Categories",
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
    "adminOnly" in tab ? isAdmin : can(tab.permission)
  )
  // Falls back to the first tab if the selected one was revoked meanwhile.
  const active =
    visibleTabs.find((tab) => tab.value === selected) ?? visibleTabs[0]

  return (
    <PageLayout
      title="Configuration"
      description="Manage roles, permissions and parish records."
    >
      {isProfileLoading || isPermissionsLoading ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-8 w-80 rounded-full" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      ) : !active ? (
        <Empty className="border">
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
          <div className="overflow-x-auto">
            <TabsList>
              {visibleTabs.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value}>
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
    </PageLayout>
  )
}
