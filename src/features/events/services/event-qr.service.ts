import type {
  EventQrSession,
  EventQrStatus,
  EventQrToken,
  QrType,
} from "@/features/events/types/event.types"
import { supabase } from "@/lib/supabase"

// The server decides everything about check-in codes (add_event_qr_sessions):
// who may show one, the event-day window, the 30 s life of an on-screen code
// and the attendance write when it's scanned.

/** Who may show which code, and the event's active sessions. */
export async function getEventQrStatus(
  eventId: string
): Promise<EventQrStatus> {
  const { data, error } = await supabase
    .rpc("get_event_qr_status", { p_event_id: eventId })
    .single()
  if (error) throw error

  // An on-screen session only counts on the event day: one started earlier
  // survives an edit that moves the event, but can't issue codes any more.
  if (!data.is_event_day) {
    return {
      ...data,
      dynamic_session_id: null,
      dynamic_created_at: null,
      dynamic_expires_at: null,
    }
  }
  return data
}

/** Starts a session of this type, or returns the one already active. */
export async function startEventQrSession(
  eventId: string,
  type: QrType
): Promise<EventQrSession> {
  const { data, error } = await supabase
    .rpc("start_event_qr_session", { p_event_id: eventId, p_qr_type: type })
    .single()
  if (error) throw error
  return data
}

/** The text to draw as the code. An on-screen one lasts 30 s. */
export async function issueEventQrToken(
  sessionId: string
): Promise<EventQrToken> {
  const { data, error } = await supabase
    .rpc("issue_event_qr_token", { p_session_id: sessionId })
    .single()
  if (error) throw error
  return data
}
