import { useAuth } from "@/features/auth/hooks/use-auth"
import { Navigate, Outlet } from "react-router-dom"

export default function GuestPage() {
  const { session, isLoading } = useAuth()

  if (isLoading) {
    return null
  }

  if (session) {
    // The dashboard sends anyone without `dashboard.view` to Announcements.
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}
