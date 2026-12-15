import PageLoader from "@/components/layout/page-loader"
import Sidebar from "@/components/layout/sidebar"
import { useNotificationsRealtime } from "@/features/notifications/hooks/use-notifications-realtime"
import { useUser } from "@/hooks/useUser"
import { Outlet } from "react-router-dom"

export default function MainLayout() {
  const { data: user, isLoading, isError } = useUser()
  // Keeps the unread badge live on every page.
  useNotificationsRealtime()

  if (isLoading) return <PageLoader />

  if (isError || !user) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-destructive">
        Unable to load user profile.
      </div>
    )
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#F6F0ED] px-2 py-2 md:flex-row md:py-6 md:pr-6">
      {/* Sidebar */}
      <Sidebar user={user} />

      <main className="min-h-0 flex-1 overflow-hidden rounded-4xl bg-white shadow-card">
        <Outlet />
      </main>
    </div>
  )
}
