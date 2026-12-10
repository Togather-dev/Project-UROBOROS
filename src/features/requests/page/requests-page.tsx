import { useState } from "react"

import PageLayout from "@/components/layout/page-layout"
import RequestsTabs from "@/features/requests/components/request-tabs"
import type { RequestTab } from "@/features/requests/types/request-tabs"
import type { UserRole } from "@/features/requests/types/users.types"
import UsersList from "@/features/requests/components/users-list"

export default function RequestsPage() {
  const [activeTab, setActiveTab] = useState<RequestTab>("users")
  const [selectedRole, setSelectedRole] = useState<UserRole>("parishioner")

  return (
    <PageLayout
      title="Requests"
      description="Manage your organisation's community."
    >
      <div className="flex flex-col gap-y-6">
        <RequestsTabs
          activeTab={activeTab}
          onActiveTabChange={setActiveTab}
          selectedRole={selectedRole}
          onSelectedRoleChange={setSelectedRole}
        />
        {activeTab === "users" && <UsersList role={selectedRole} />}
      </div>
    </PageLayout>
  )
}
