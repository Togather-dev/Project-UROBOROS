import { useState } from "react"

/**
 * Asks before a dialog with unsaved edits closes (Esc, the close button or
 * Cancel). The form reports dirtiness with `setDirty`; a successful save calls
 * `close` to skip the question. Spread `confirmProps` onto a `ConfirmDialog`.
 */
export function useDiscardGuard(onOpenChange: (open: boolean) => void) {
  const [dirty, setDirty] = useState(false)
  const [asking, setAsking] = useState(false)

  const close = () => {
    setDirty(false)
    setAsking(false)
    onOpenChange(false)
  }

  return {
    setDirty,
    close,
    onOpenChange: (open: boolean) => {
      if (open) onOpenChange(true)
      else if (dirty) setAsking(true)
      else close()
    },
    confirmProps: {
      open: asking,
      onOpenChange: setAsking,
      title: "Discard changes?",
      description: "Your changes haven't been saved and will be lost.",
      confirmText: "Discard",
      cancelText: "Keep editing",
      destructive: true,
      onConfirm: close,
    },
  }
}
