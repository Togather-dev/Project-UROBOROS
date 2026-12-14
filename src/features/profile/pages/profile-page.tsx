import { useState } from "react"

import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import PageLayout from "@/components/layout/page-layout"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { useLogout } from "@/features/auth/hooks/use-logout"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { SubmissionFormDialog } from "@/features/feedbacks/components/submission-form-dialog"
import { useAdminInboxCounts } from "@/features/feedbacks/hooks/use-admin-submissions"
import type { SubmissionKind } from "@/features/feedbacks/types/submission.types"
import { countByBucket } from "@/features/feedbacks/utils/submissions"
import { PERMISSIONS } from "@/features/permissions/constants"
import { usePermissionChecker } from "@/features/permissions/hooks/use-permissions"
import { BirthMonthDialog } from "@/features/profile/components/birth-month-dialog"
import { ChoiceDialog } from "@/features/profile/components/choice-dialog"
import { DeleteAccountDialog } from "@/features/profile/components/delete-account-dialog"
import { EditProfileDialog } from "@/features/profile/components/edit-profile-dialog"
import { PasswordDialog } from "@/features/profile/components/password-dialog"
import {
  ProfileCover,
  ProfileCoverSkeleton,
} from "@/features/profile/components/profile-cover"
import { SettingsGroup } from "@/features/profile/components/settings-group"
import {
  SettingsControlRow,
  SettingsRow,
} from "@/features/profile/components/settings-row"
import {
  ETHNICITY_GROUPS,
  GENDER_OPTIONS,
  NOT_DISCLOSED,
} from "@/features/profile/constants/about-you"
import { useHasPassword } from "@/features/profile/hooks/use-account"
import { useFamily } from "@/features/profile/hooks/use-family"
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  useNotificationPreferences,
  useSetNotificationPreference,
} from "@/features/profile/hooks/use-notification-preferences"
import { useUpdateProfileDetails } from "@/features/profile/hooks/use-profile"
import type { NotificationPreferenceKey } from "@/features/profile/services/profile.service"
import { formatBirthMonth } from "@/features/profile/utils/birthday"
import { useUser } from "@/hooks/useUser"

type OpenDialog =
  | "edit"
  | "ethnicity"
  | "gender"
  | "birthday"
  | "password"
  | "delete"
  | "logout"
  | SubmissionKind

const NOTIFICATION_ROWS: {
  key: NotificationPreferenceKey
  icon: string
  title: string
  subtitle: string
}[] = [
  {
    key: "general_announcements",
    icon: "mingcute:announcement-line",
    title: "General Announcements",
    subtitle: "All announcements for the whole community.",
  },
  {
    key: "ministry_updates",
    icon: "mingcute:church-line",
    title: "Ministry Updates",
    subtitle:
      "Updates and announcements from the ministries and groups you participate in.",
  },
  {
    key: "comments",
    icon: "mingcute:chat-3-line",
    title: "Comments",
    subtitle: "Comments on the general announcements.",
  },
  {
    key: "submission_updates",
    icon: "mingcute:send-plane-line",
    title: "Feedback & Request Updates",
    subtitle:
      "Get notified when your feedback or request is taken by an admin.",
  },
  {
    key: "upcoming_events",
    icon: "mingcute:calendar-2-line",
    title: "Upcoming Events",
    subtitle: "Receive reminders the day before upcoming events.",
  },
]

function plural(count: number, one: string, many: string) {
  return `${count} ${count === 1 ? one : many}`
}

/**
 * Profile, as v2's Profile tab: your account, About You, the management pages
 * your permissions open, notification preferences, help and account settings.
 */
export default function ProfilePage() {
  const { user } = useAuth()
  const { data: profile } = useUser()
  const [open, setOpen] = useState<OpenDialog | null>(null)
  const close = () => setOpen(null)
  const dialogProps = (name: OpenDialog) => ({
    open: open === name,
    onOpenChange: (next: boolean) => setOpen(next ? name : null),
  })

  const hasPassword = useHasPassword()
  const { can } = usePermissionChecker()
  const family = useFamily()
  const details = useUpdateProfileDetails()
  const preferences = useNotificationPreferences()
  const setPreference = useSetNotificationPreference()
  const logout = useLogout()

  const canViewFamilies = can(PERMISSIONS.viewFamilies)
  const canManageRoles = can(PERMISSIONS.manageRoles)
  const canManagePermissions = can(PERMISSIONS.managePermissions)
  const canManageFeedback = can(PERMISSIONS.manageFeedback)
  const inboxCounts = useAdminInboxCounts(undefined, canManageFeedback)
  const newSubmissions = inboxCounts.data
    ? countByBucket(inboxCounts.data).new
    : 0

  const saveDetail = (input: Parameters<typeof details.mutate>[0]) =>
    details.mutate(input, { onSuccess: close })

  const prefs = preferences.data ?? DEFAULT_NOTIFICATION_PREFERENCES
  const familySummary = family.data
    ? `${plural(family.data.parents.length, "guardian", "guardians")} · ${plural(family.data.children.length, "child", "children")}`
    : "Guardians and children in your household"

  // Each Management row follows its own permission, as in v2.
  const managementRows = [
    canViewFamilies && {
      icon: "mingcute:group-3-line",
      title: "Families",
      subtitle: "See every family in the parish",
      to: "/configuration?tab=families",
    },
    (canManageRoles || canManagePermissions) && {
      icon: "mingcute:user-setting-line",
      title: "Users",
      subtitle:
        canManageRoles && canManagePermissions
          ? "Change a user's role or permissions"
          : canManagePermissions
            ? "Change a user's permissions"
            : "Change a user's role",
      to: "/configuration?tab=users",
    },
    canManageFeedback && {
      icon: "mingcute:inbox-line",
      title: "Feedback & Requests",
      subtitle: "Review feedback and requests, and reply",
      to: "/profile/feedback-inbox",
      trailing:
        newSubmissions > 0 ? (
          <Badge className="h-6 bg-amber-50 px-2.5 font-semibold text-amber-800 ring-1 ring-amber-200">
            {newSubmissions} new
          </Badge>
        ) : undefined,
    },
    canManagePermissions && {
      icon: "mingcute:settings-3-line",
      title: "Configuration",
      subtitle: "Choose what each role can do",
      to: "/configuration?tab=permissions",
    },
  ].filter((row) => row !== false)

  return (
    <PageLayout
      title="Profile"
      description="Manage your account, family and preferences."
    >
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        {profile ? (
          <ProfileCover
            profile={profile}
            email={user?.email}
            onEdit={() => setOpen("edit")}
          />
        ) : (
          <ProfileCoverSkeleton />
        )}

        <div className="mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-6">
          <SettingsGroup title="About You">
            <SettingsRow
              icon="mingcute:home-4-line"
              title="Family"
              subtitle={familySummary}
              to="/profile/family"
            />
            <SettingsRow
              icon="mingcute:earth-2-line"
              title="Ethnicity"
              subtitle={profile?.ethnicity ?? NOT_DISCLOSED}
              onClick={() => setOpen("ethnicity")}
            />
            <SettingsRow
              icon="mingcute:user-heart-line"
              title="Gender"
              subtitle={profile?.gender ?? NOT_DISCLOSED}
              onClick={() => setOpen("gender")}
            />
            <SettingsRow
              icon="mingcute:cake-line"
              title="Birth Month & Year"
              subtitle={
                profile?.birthday
                  ? formatBirthMonth(profile.birthday)
                  : NOT_DISCLOSED
              }
              onClick={() => setOpen("birthday")}
            />
          </SettingsGroup>

          {managementRows.length > 0 && (
            <SettingsGroup title="Management">
              {managementRows.map((row) => (
                <SettingsRow key={row.title} {...row} />
              ))}
            </SettingsGroup>
          )}

          <SettingsGroup
            title="Notification Preferences"
            description="Choose what the mobile app notifies you about."
          >
            {NOTIFICATION_ROWS.map((row) => (
              <SettingsControlRow
                key={row.key}
                icon={row.icon}
                title={row.title}
                subtitle={row.subtitle}
                control={
                  <Switch
                    aria-label={row.title}
                    checked={prefs[row.key]}
                    disabled={preferences.isPending}
                    onCheckedChange={(value) =>
                      setPreference.mutate({ key: row.key, value })
                    }
                  />
                }
              />
            ))}
          </SettingsGroup>

          <SettingsGroup title="Help & Support">
            <SettingsRow
              icon="mingcute:chat-3-line"
              title="Send Feedback"
              subtitle="Report a problem or share how the app feels to use."
              onClick={() => setOpen("feedback")}
            />
            <SettingsRow
              icon="mingcute:send-plane-line"
              title="Request a Feature"
              subtitle="Suggest something new and tell us why it would help."
              onClick={() => setOpen("feature_request")}
            />
            <SettingsRow
              icon="mingcute:task-2-line"
              title="My Submissions"
              subtitle="See the status of what you've sent and any replies."
              to="/profile/submissions"
            />
          </SettingsGroup>

          <SettingsGroup title="Account Settings">
            <SettingsRow
              icon="mingcute:lock-line"
              title={hasPassword ? "Change Password" : "Set Password"}
              onClick={() => setOpen("password")}
            />
            <SettingsRow
              icon="mingcute:exit-line"
              title="Log Out"
              onClick={() => setOpen("logout")}
            />
            <SettingsRow
              icon="mingcute:delete-2-line"
              title="Delete Account"
              destructive
              onClick={() => setOpen("delete")}
            />
          </SettingsGroup>
        </div>
      </div>

      {profile && (
        <EditProfileDialog profile={profile} {...dialogProps("edit")} />
      )}
      <ChoiceDialog
        {...dialogProps("ethnicity")}
        title="Ethnicity"
        description="Helps the parish understand who it serves. Choose “Not stated” if you'd rather not say."
        groups={ETHNICITY_GROUPS}
        selected={profile?.ethnicity ?? null}
        isPending={details.isPending}
        onSave={(ethnicity) => saveDetail({ ethnicity })}
      />
      <ChoiceDialog
        {...dialogProps("gender")}
        title="Gender"
        description="Choose the option that describes you."
        groups={[
          {
            options: GENDER_OPTIONS.map((value) => ({ label: value, value })),
          },
        ]}
        selected={profile?.gender ?? null}
        isPending={details.isPending}
        onSave={(gender) => saveDetail({ gender })}
      />
      <BirthMonthDialog
        {...dialogProps("birthday")}
        value={profile?.birthday ?? null}
        isPending={details.isPending}
        onSave={(birthday) => saveDetail({ birthday })}
      />
      <SubmissionFormDialog kind="feedback" {...dialogProps("feedback")} />
      <SubmissionFormDialog
        kind="feature_request"
        {...dialogProps("feature_request")}
      />
      <PasswordDialog
        mode={hasPassword ? "change" : "set"}
        {...dialogProps("password")}
      />
      <DeleteAccountDialog {...dialogProps("delete")} />
      <ConfirmDialog
        {...dialogProps("logout")}
        title="Log Out?"
        description="Are you sure you want to log out?"
        confirmText="Log Out"
        destructive
        isPending={logout.isPending}
        onConfirm={() => logout.mutate()}
      />
    </PageLayout>
  )
}
