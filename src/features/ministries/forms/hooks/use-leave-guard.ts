import { useEffect, useRef } from "react"
import { useBlocker } from "react-router-dom"

/**
 * Asks before leaving a page with unsaved work: in-app navigation shows a
 * `ConfirmDialog` (spread `confirmProps`), closing or reloading the tab gets
 * the browser's own prompt. Call `allowLeave()` right before navigating away
 * on purpose, e.g. after a save.
 */
export function useLeaveGuard(
  when: boolean,
  copy: { title: string; description: string; confirmText: string }
) {
  const allowed = useRef(false)
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      when &&
      !allowed.current &&
      currentLocation.pathname !== nextLocation.pathname
  )

  useEffect(() => {
    if (!when) return
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener("beforeunload", onBeforeUnload)
    return () => window.removeEventListener("beforeunload", onBeforeUnload)
  }, [when])

  return {
    allowLeave: () => {
      allowed.current = true
    },
    confirmProps: {
      ...copy,
      open: blocker.state === "blocked",
      onOpenChange: (open: boolean) => {
        if (!open && blocker.state === "blocked") blocker.reset()
      },
      cancelText: "Stay",
      destructive: true,
      onConfirm: () => blocker.proceed?.(),
    },
  }
}
