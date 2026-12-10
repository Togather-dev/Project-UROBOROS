import { useState } from "react"
import { Icon } from "@iconify/react"
import { useSearchParams } from "react-router-dom"

import CartoonizedChurch from "@/assets/images/CartoonizedChurch.png"
import PageLayout from "@/components/layout/page-layout"
import { Button } from "@/components/ui/button"
import { GroupDetail } from "@/features/ministries/components/group-detail"
import { MinistryFormDialog } from "@/features/ministries/components/ministry-form-dialog"
import { MinistryList } from "@/features/ministries/components/ministry-list"
import { MinistryOverview } from "@/features/ministries/components/ministry-overview"
import { useGroup } from "@/features/ministries/hooks/use-groups"
import { useCanAdministerMinistries } from "@/features/ministries/hooks/use-ministry-access"
import { cn } from "@/lib/utils"

const GROUP_PARAM = "groupId"
const MINISTRY_PARAM = "ministryId"
const ANNOUNCEMENT_PARAM = "announcementId"

/**
 * Master/detail: ministries and their groups on the left; on the right the
 * selected group, or a ministry's overview. The selection lives in
 * `?groupId=` or `?ministryId=` (never both) so it can be linked to. Below
 * `lg` only one pane shows at a time.
 */
export default function MinistriesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const groupId = searchParams.get(GROUP_PARAM)
  const ministryId = groupId ? null : searchParams.get(MINISTRY_PARAM)
  const hasSelection = Boolean(groupId || ministryId)
  const canCreate = useCanAdministerMinistries()
  const [createOpen, setCreateOpen] = useState(false)
  // Shares the detail pane's cache; tells the list which ministry to highlight.
  const { data: selectedGroup } = useGroup(groupId)

  const select = (param: string | null, id: string | null) =>
    setSearchParams((params) => {
      params.delete(GROUP_PARAM)
      params.delete(MINISTRY_PARAM)
      params.delete(ANNOUNCEMENT_PARAM)
      // A new selection opens on its first tab.
      params.delete("tab")
      if (param && id) params.set(param, id)
      return params
    })
  const selectGroup = (id: string) => select(GROUP_PARAM, id)
  const selectMinistry = (id: string) => select(MINISTRY_PARAM, id)
  const clearSelection = () => select(null, null)

  return (
    <PageLayout
      title="Ministries"
      description="Ministries, their groups and members."
      actions={
        canCreate && (
          <div className="pr-4 md:pr-8">
            <Button onClick={() => setCreateOpen(true)}>
              <Icon icon="mingcute:add-line" />
              Create ministry
            </Button>
          </div>
        )
      }
      contentClassName="flex overflow-hidden p-0 md:p-0"
    >
      <aside
        aria-label="Ministries"
        className={cn(
          "min-h-0 w-full overflow-y-auto lg:w-[25rem] lg:shrink-0 lg:border-r lg:border-brand-outline",
          hasSelection && "hidden lg:block"
        )}
      >
        <MinistryList
          activeMinistryId={ministryId ?? selectedGroup?.ministry_id ?? null}
          onSelectMinistry={selectMinistry}
        />
      </aside>

      <div
        className={cn(
          "min-h-0 min-w-0 flex-1",
          hasSelection ? "flex flex-col" : "hidden lg:flex"
        )}
      >
        {groupId ? (
          <GroupDetail
            groupId={groupId}
            onBack={clearSelection}
            onOpenMinistry={selectMinistry}
          />
        ) : ministryId ? (
          <MinistryOverview
            ministryId={ministryId}
            onBack={clearSelection}
            onSelectGroup={selectGroup}
            onDeleted={clearSelection}
          />
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <img
              src={CartoonizedChurch}
              alt=""
              className="w-56 max-w-full opacity-80"
            />
            <p className="text-lg font-semibold tracking-wide text-primary/40 uppercase">
              Open a ministry or group
            </p>
          </div>
        )}
      </div>

      {canCreate && (
        <MinistryFormDialog open={createOpen} onOpenChange={setCreateOpen} />
      )}
    </PageLayout>
  )
}
