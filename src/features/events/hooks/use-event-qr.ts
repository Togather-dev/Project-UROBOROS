import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"

import { eventKeys } from "@/features/events/hooks/events-keys"
import {
  getEventQrStatus,
  issueEventQrToken,
  startEventQrSession,
} from "@/features/events/services/event-qr.service"
import type { QrType } from "@/features/events/types/event.types"
import { qrMsLeft } from "@/features/events/utils/event.utils"

/** Who may show which code for the event, and its active sessions. */
export function useEventQrStatus(eventId: string, enabled: boolean) {
  return useQuery({
    queryKey: eventKeys.qrStatus(eventId),
    queryFn: () => getEventQrStatus(eventId),
    enabled,
    staleTime: 0,
  })
}

/**
 * The code to draw. Starting a session returns the active one if there is
 * one, so opening the dialog twice doesn't make a second. An on-screen code
 * is fetched again as it runs out; a printable one never changes.
 */
export function useEventQrToken(
  eventId: string,
  type: QrType,
  enabled: boolean
) {
  return useQuery({
    queryKey: [...eventKeys.qrStatus(eventId), "token", type],
    queryFn: async () => {
      const session = await startEventQrSession(eventId, type)
      const token = await issueEventQrToken(session.session_id)
      return { ...token, receivedAt: Date.now() }
    },
    enabled,
    staleTime: type === "static" ? Infinity : 0,
    gcTime: 0,
    refetchInterval: (query) => {
      const data = query.state.data
      if (type === "static" || !data) return false
      const left = qrMsLeft(
        data.token_expires_at,
        data.server_now,
        data.receivedAt,
        Date.now()
      )
      // Fetch the next code a moment before this one expires.
      return Math.max(500, left - 750)
    },
    refetchIntervalInBackground: true,
    retry: 1,
  })
}

/** Whole seconds an on-screen code has left, ticking every quarter second. */
export function useSecondsLeft(
  token:
    | {
        token_expires_at: string | null
        server_now: string
        receivedAt: number
      }
    | undefined
) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!token?.token_expires_at) return
    const timer = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(timer)
  }, [token])

  if (!token?.token_expires_at) return null
  const left = qrMsLeft(
    token.token_expires_at,
    token.server_now,
    token.receivedAt,
    now
  )
  const total = qrMsLeft(
    token.token_expires_at,
    token.server_now,
    token.receivedAt,
    token.receivedAt
  )
  return {
    seconds: Math.max(0, Math.ceil(left / 1000)),
    fraction: total > 0 ? Math.min(1, Math.max(0, left / total)) : 0,
  }
}
