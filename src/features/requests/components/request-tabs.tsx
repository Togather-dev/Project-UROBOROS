import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type {
  RequestTab,
  RequestsTabsProps,
} from "@/features/requests/types/request-tabs"
import { isUserRole, roleOptions } from "@/features/requests/utils"

export default function RequestsTabs({
  activeTab,
  onActiveTabChange,
  selectedRole,
  onSelectedRoleChange,
}: RequestsTabsProps) {
  return (
    <div className="flex flex-col gap-2 md:flex-row md:items-center">
      <Tabs
        value={activeTab}
        onValueChange={(value) => onActiveTabChange(value as RequestTab)}
      >
        <TabsList>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="families">Families</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="licenses">Licenses</TabsTrigger>
        </TabsList>
      </Tabs>
      {activeTab === "users" && (
        <Select
          items={roleOptions}
          value={selectedRole}
          onValueChange={(value) => {
            if (isUserRole(value)) {
              onSelectedRoleChange(value)
            }
          }}
        >
          <SelectTrigger className="w-45">
            <SelectValue placeholder="Select role" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {roleOptions.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      )}
    </div>
  )
}
