import { format, formatDistanceToNowStrict } from "date-fns"

/** "3 hours ago", "2 days ago". */
export function timeAgo(iso: string) {
  return formatDistanceToNowStrict(new Date(iso), { addSuffix: true })
}

/** "Jul 13, 2026". */
export function formatDate(iso: string) {
  return format(new Date(iso), "MMM d, yyyy")
}

/** "July 13, 2026 at 6:30 PM". */
export function formatDateTime(iso: string) {
  return format(new Date(iso), "MMMM d, yyyy 'at' h:mm a")
}

/** "Mary Jane"; falls back when both parts are blank. */
export function fullName(
  person:
    | { first_name?: string | null; last_name?: string | null }
    | null
    | undefined,
  fallback = "Unknown user"
) {
  const name = [person?.first_name, person?.last_name]
    .filter(Boolean)
    .join(" ")
    .trim()
  return name || fallback
}

/** "MJ" for an avatar fallback. */
export function initials(
  person:
    { first_name?: string | null; last_name?: string | null } | null | undefined
) {
  const letters = [person?.first_name, person?.last_name]
    .map((part) => part?.trim().charAt(0) ?? "")
    .join("")
  return letters.toUpperCase() || "?"
}

/** Storage-safe base name, e.g. "Parish Budget (2026)" -> "parish-budget-2026". */
export function slugifyFileName(value: string) {
  const slug = value
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .toLowerCase()
  return slug || "file"
}

/** "Report.PDF" -> "pdf". */
export function getFileExtension(name: string) {
  const match = /\.([^./\\]+)$/.exec(name)
  return match ? match[1].toLowerCase() : null
}

/** "1.2 MB". */
export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
