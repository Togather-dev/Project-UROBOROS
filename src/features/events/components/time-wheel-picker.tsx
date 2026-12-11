import { useEffect, useRef, useState, type KeyboardEvent } from "react"

import { cn } from "@/lib/utils"

/** Height of one row, in px; the wheel shows five rows. */
const ROW = 48
const VISIBLE = 5
const PAD = ((VISIBLE - 1) / 2) * ROW

const HOURS = ["12", ...Array.from({ length: 11 }, (_, i) => String(i + 1))]
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"))
const PERIODS = ["AM", "PM"]

/** "HH:mm" (24-hour) as wheel positions: hour 0–11 (0 = 12), minute, AM/PM. */
function toParts(value: string) {
  const [h = 0, m = 0] = value.split(":").map(Number)
  return { hour: h % 12, minute: m, period: h >= 12 ? 1 : 0 }
}

const toValue = (hour: number, minute: number, period: number) =>
  `${String(hour + period * 12).padStart(2, "0")}:${String(minute).padStart(2, "0")}`

/**
 * The time as three wheels (hour, minute, AM/PM), after Staging's poll time
 * picker. Fixes over the old one: it opens at the given time rather than
 * always "now"; the middle row is the chosen one (rows snap into place, so
 * the highlight always matches); clicking a row or using the arrow keys
 * moves to it; and each wheel keeps its own rows, so two pickers can't
 * reach into each other.
 */
export function TimeWheelPicker({
  value,
  onChange,
}: {
  /** "HH:mm", 24-hour. */
  value: string
  onChange: (value: string) => void
}) {
  const { hour, minute, period } = toParts(value)

  return (
    <div className="relative flex items-center justify-center gap-1">
      {/* The band behind the middle row, across all three wheels. */}
      <div
        className="pointer-events-none absolute inset-x-0 rounded-xl bg-brand-tint"
        style={{ top: PAD, height: ROW }}
        aria-hidden
      />
      <Wheel
        label="Hour"
        items={HOURS}
        index={hour}
        onChange={(next) => onChange(toValue(next, minute, period))}
      />
      <span
        className="relative pb-1 text-3xl font-bold text-primary"
        aria-hidden
      >
        :
      </span>
      <Wheel
        label="Minute"
        items={MINUTES}
        index={minute}
        onChange={(next) => onChange(toValue(hour, next, period))}
      />
      <Wheel
        label="AM or PM"
        items={PERIODS}
        index={period}
        onChange={(next) => onChange(toValue(hour, minute, next))}
        className="ml-2"
      />
    </div>
  )
}

function Wheel({
  label,
  items,
  index,
  onChange,
  className,
}: {
  label: string
  items: string[]
  index: number
  onChange: (index: number) => void
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  // The row in the middle right now, for the highlight while scrolling.
  const [live, setLive] = useState(index)
  const committed = useRef(index)
  const settle = useRef<number | undefined>(undefined)
  const mounted = useRef(false)
  const last = items.length - 1
  const clamp = (i: number) => Math.min(last, Math.max(0, i))

  // Bring the wheel to `index`: at once when it opens, smoothly after
  // (e.g. "Now"). The scroll that follows settles on the same row, so it
  // doesn't report a change back.
  useEffect(() => {
    const node = ref.current
    if (!node) return
    committed.current = index
    if (Math.round(node.scrollTop / ROW) !== index) {
      node.scrollTo({
        top: index * ROW,
        behavior: mounted.current ? "smooth" : "instant",
      })
    }
    mounted.current = true
  }, [index])

  // The settle timer outlives the render it started in, so it reads the
  // latest handler (another wheel may have moved in the meantime).
  const onChangeRef = useRef(onChange)
  useEffect(() => {
    onChangeRef.current = onChange
  })

  useEffect(() => () => window.clearTimeout(settle.current), [])

  const scrollToRow = (i: number) =>
    ref.current?.scrollTo({ top: clamp(i) * ROW, behavior: "smooth" })

  const onScroll = () => {
    const node = ref.current
    if (!node) return
    const i = clamp(Math.round(node.scrollTop / ROW))
    if (i !== live) setLive(i)
    // Report the row once the wheel stops, not every row it passes.
    window.clearTimeout(settle.current)
    settle.current = window.setTimeout(() => {
      const settled = clamp(Math.round(node.scrollTop / ROW))
      if (settled !== committed.current) {
        committed.current = settled
        onChangeRef.current(settled)
      }
    }, 120)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step: Record<string, number> = {
      ArrowUp: -1,
      ArrowDown: 1,
      PageUp: -5,
      PageDown: 5,
    }
    if (e.key in step) scrollToRow(live + step[e.key])
    else if (e.key === "Home") scrollToRow(0)
    else if (e.key === "End") scrollToRow(last)
    else return
    e.preventDefault()
  }

  return (
    <div
      ref={ref}
      role="spinbutton"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={last}
      aria-valuenow={live}
      aria-valuetext={items[live]}
      onScroll={onScroll}
      onKeyDown={onKeyDown}
      className={cn(
        "relative w-20 snap-y snap-mandatory [scrollbar-width:none] overflow-y-auto overscroll-contain rounded-xl [mask-image:linear-gradient(to_bottom,transparent,black_30%,black_70%,transparent)] outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-scrollbar]:hidden",
        className
      )}
      style={{ height: ROW * VISIBLE, paddingBlock: PAD }}
    >
      {items.map((item, i) => (
        <div
          key={item}
          aria-hidden
          onClick={() => scrollToRow(i)}
          className={cn(
            "flex cursor-pointer snap-center items-center justify-center tabular-nums transition-[color,font-size] select-none",
            i === live
              ? "text-3xl font-bold text-primary"
              : "text-2xl text-foreground/45"
          )}
          style={{ height: ROW }}
        >
          {item}
        </div>
      ))}
    </div>
  )
}
