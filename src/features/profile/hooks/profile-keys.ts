/** The signed-in profile itself stays under `["profile"]` (see `useUser`). */
export const PROFILE_KEY = ["profile"] as const

export const profileKeys = {
  notificationPreferences: (userId: string | undefined) =>
    ["notification-preferences", userId] as const,
}

export const familyKeys = {
  all: ["my-family"] as const,
  members: (userId: string | undefined) =>
    [...familyKeys.all, "members", userId] as const,
  invitations: (userId: string | undefined) =>
    [...familyKeys.all, "invitations", userId] as const,
}
