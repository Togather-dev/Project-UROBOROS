import { Fragment } from "react"

import { cn } from "@/lib/utils"

const URL_PATTERN = /(https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"])/g

/** Plain text with line breaks preserved and http(s) links made clickable. */
export function LinkifiedText({
  text,
  className,
}: {
  text: string
  className?: string
}) {
  const parts = text.split(URL_PATTERN)

  return (
    <p className={cn("break-words whitespace-pre-wrap", className)}>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <a
            key={index}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium underline underline-offset-2"
          >
            {part}
          </a>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        )
      )}
    </p>
  )
}
