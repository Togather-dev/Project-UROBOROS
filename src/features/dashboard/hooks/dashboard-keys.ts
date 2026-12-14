export const dashboardKeys = {
  all: ["dashboard"] as const,
  summary: (userId: string | undefined) =>
    [...dashboardKeys.all, "summary", userId] as const,
}
