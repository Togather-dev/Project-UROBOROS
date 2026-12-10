import { Link } from "react-router-dom"

export default function NotFoundPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[#F6F0ED] p-6 text-center">
      <h1 className="text-3xl font-semibold text-primary">Page not found</h1>
      <p className="text-muted-foreground">
        The page you’re looking for doesn’t exist.
      </p>

      <Link
        to="/"
        className="rounded-full bg-primary px-5 py-2.5 text-sm text-primary-foreground"
      >
        Return home
      </Link>
    </main>
  )
}
