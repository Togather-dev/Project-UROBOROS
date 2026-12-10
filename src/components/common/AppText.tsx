import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

type AppTextProps =
  | ({ variant: "title" } & ComponentProps<"h1">)
  | ({ variant: "description" } & ComponentProps<"p">)

export function AppText({ variant, className, ...props }: AppTextProps) {
  if (variant === "title") {
    return (
      <h1
        className={cn("text-xl font-semibold text-primary", className)}
        {...props}
      />
    )
  }

  return (
    <p className={cn("text-sm text-muted-foreground", className)} {...props} />
  )
}
