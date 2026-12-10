import PageLoader from "@/components/layout/page-loader"
import Sidebar from "@/components/layout/sidebar"
import { useUser } from "@/hooks/useUser"
import { Outlet } from "react-router-dom"

export default function MainLayout() {
  const { data: user, isLoading, isError } = useUser()

  if (isLoading) return <PageLoader />

  if (isError || !user) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-destructive">
        Unable to load user profile.
      </div>
    )
  }

  return (
    <div className="flex h-dvh overflow-hidden flex-col bg-[#F6F0ED] px-2 py-2 md:flex-row md:py-6 md:pr-6">
      {/* Sidebar */}
      <Sidebar user={user} />

      <main className="min-h-0 flex-1 overflow-hidden rounded-4xl bg-white shadow-card">
        <Outlet />
      </main>
    </div>
  )
}
