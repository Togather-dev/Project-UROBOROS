import { useEffect, useMemo, useState, type ReactNode } from "react"
import type { Session } from "@supabase/supabase-js"

import {
  AuthContext,
  type AuthContextValue,
} from "@/context/auth-context"
import {
  getSession,
  onAuthStateChange,
} from "@/features/auth/services/auth-service"

type AuthProviderProps = {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    getSession()
      .then(setSession)
      .finally(() => setIsLoading(false))

    return onAuthStateChange((nextSession) => {
      setSession(nextSession)
      setIsLoading(false)
    })
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      isLoading,
    }),
    [session, isLoading]
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
