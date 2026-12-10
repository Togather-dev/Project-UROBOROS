const PENDING_SIGNUP_STORAGE_KEY = "pending-signup-verification"

export const RESEND_COOLDOWN_SECONDS = 60

export type PendingSignupVerification = {
  email: string
  sentAt: number
}

export function savePendingSignup(
  pendingSignup: PendingSignupVerification
): void {
  sessionStorage.setItem(
    PENDING_SIGNUP_STORAGE_KEY,
    JSON.stringify(pendingSignup)
  )
}

export function getPendingSignup(): PendingSignupVerification | null {
  const storedValue = sessionStorage.getItem(PENDING_SIGNUP_STORAGE_KEY)

  if (!storedValue) return null

  try {
    const pendingSignup: unknown = JSON.parse(storedValue)

    if (
      typeof pendingSignup === "object" &&
      pendingSignup !== null &&
      "email" in pendingSignup &&
      typeof pendingSignup.email === "string" &&
      "sentAt" in pendingSignup &&
      typeof pendingSignup.sentAt === "number"
    ) {
      return pendingSignup as PendingSignupVerification
    }
  } catch {
    // Invalid storage is cleared below.
  }

  clearPendingSignup()
  return null
}

export function clearPendingSignup(): void {
  sessionStorage.removeItem(PENDING_SIGNUP_STORAGE_KEY)
}

export function getRemainingResendSeconds(sentAt: number): number {
  const elapsedSeconds = (Date.now() - sentAt) / 1000
  return Math.max(0, Math.ceil(RESEND_COOLDOWN_SECONDS - elapsedSeconds))
}
