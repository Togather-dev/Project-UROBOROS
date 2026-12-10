import { useCallback, type Ref } from "react"

const LINE_HEIGHT_PX = 16

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value)
  else if (ref) ref.current = value
}

/**
 * Lets a plain (vertical) mouse wheel scroll a horizontal strip sideways.
 * Returns a callback ref; pass the caller's own `ref` to keep it working.
 *
 * Trackpad swipes and Shift+wheel already scroll horizontally and are left
 * alone. At either end of the strip the wheel scrolls the page as usual.
 */
export function useHorizontalWheelScroll<T extends HTMLElement>(
  forwardedRef?: Ref<T>
) {
  return useCallback(
    (node: T | null) => {
      assignRef(forwardedRef, node)
      if (!node) return

      const onWheel = (event: WheelEvent) => {
        if (event.ctrlKey) return
        if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return

        const maxScroll = node.scrollWidth - node.clientWidth
        if (maxScroll <= 0) return

        const delta =
          event.deltaMode === WheelEvent.DOM_DELTA_LINE
            ? event.deltaY * LINE_HEIGHT_PX
            : event.deltaY
        const atStart = node.scrollLeft <= 0
        const atEnd = node.scrollLeft >= maxScroll - 1
        if ((delta < 0 && atStart) || (delta > 0 && atEnd)) return

        event.preventDefault()
        node.scrollBy({ left: delta })
      }

      // Non-passive so the vertical scroll can be cancelled.
      node.addEventListener("wheel", onWheel, { passive: false })
      return () => {
        node.removeEventListener("wheel", onWheel)
        assignRef(forwardedRef, null)
      }
    },
    [forwardedRef]
  )
}
