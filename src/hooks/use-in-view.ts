import { useEffect, useRef } from "react"

/**
 * Calls `onInView` whenever the returned ref's element scrolls into view.
 * Used as an infinite-scroll sentinel.
 */
export function useInView<T extends Element>(
  onInView: () => void,
  { enabled = true, rootMargin = "400px" } = {}
) {
  const ref = useRef<T>(null)
  const callback = useRef(onInView)

  useEffect(() => {
    callback.current = onInView
  })

  useEffect(() => {
    const element = ref.current
    if (!element || !enabled) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) callback.current()
      },
      { rootMargin }
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [enabled, rootMargin])

  return ref
}
