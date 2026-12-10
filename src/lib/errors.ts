/**
 * A write that RLS filtered out entirely. PostgREST answers a fully filtered
 * UPDATE/DELETE with success and zero rows, so the row count is the only signal.
 */
export class PermissionDeniedError extends Error {
  constructor(message = "You don't have permission to do that.") {
    super(message)
    this.name = "PermissionDeniedError"
  }
}

type PostgrestLikeError = { code?: string; message?: string }

/**
 * Turns a Supabase/RPC error into copy for a toast. `P0001` is a message the
 * database wrote for people (e.g. "Pin 1 is already taken"); `42501` means the
 * server refused for lack of permission.
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof PermissionDeniedError) return error.message

  const { code, message } = (error ?? {}) as PostgrestLikeError
  if (code === "42501") return "You don't have permission to do that."
  if (message) return message
  return "Something went wrong. Please try again."
}
