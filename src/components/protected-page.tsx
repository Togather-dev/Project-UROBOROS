import { useAuth } from "@/features/auth/hooks/use-auth"
import { Navigate, Outlet } from "react-router-dom"

export default function ProtectedPage() {
  const { session, isLoading } = useAuth()

  if (isLoading) return null

  if (!session) return <Navigate to="/" replace />

  return <Outlet />
}
