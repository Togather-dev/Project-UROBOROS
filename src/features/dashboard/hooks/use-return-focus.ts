import { useRef } from "react"

/**
 * Where focus goes when a dialog closes: back to the button that opened it,
 * or, when that button went with the item it was for, to the card or dialog
 * it was in.
 */
export function useReturnFocus() {
  const opener = useRef<HTMLElement | null>(null)
  const container = useRef<HTMLElement | null>(null)

  return {
    /** Call with the clicked button before opening the dialog. */
    remember: (button: HTMLElement) => {
      opener.current = button
      container.current = button.closest<HTMLElement>("[role=dialog], section")
    },
    finalFocus: () =>
      opener.current?.isConnected ? opener.current : container.current,
  }
}
