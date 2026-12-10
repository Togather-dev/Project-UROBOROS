import { Icon } from "@iconify/react"

export default function PageLoader() {
  return (
    <div className="flex min-h-dvh items-center justify-center">
      <Icon
        icon="mingcute:loading-3-fill"
        className="animate-spin"
        width={24}
      />
    </div>
  )
}
