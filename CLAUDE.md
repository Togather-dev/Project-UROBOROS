# CLAUDE.md

Saint Laurence web app (`saint-laurence-web`): the parish admin/member web client, being rebuilt in TypeScript feature by feature on the `migration/saint-laurence-web` branch.

## Stack
- Vite 8 + React 19 + TypeScript (strict, `noUnusedLocals/Parameters`)
- Tailwind CSS v4 (config lives in `src/index.css`, no `tailwind.config`)
- shadcn/ui, style `base-nova`, built on **Base UI** (`@base-ui/react`), not Radix
- TanStack Query v5 for server state; Supabase (`@supabase/supabase-js`) as backend
- react-router-dom v7, react-hook-form + zod v4, date-fns
- Icons: `@iconify/react` with the **mingcute** set (`mingcute:*-line` / `-fill`); lucide only inside generated shadcn components

## Commands
```bash
npm run dev        # Vite dev server
npm run build      # tsc -b && vite build
npm run lint       # eslint .
npm run typecheck  # tsc --noEmit
npm run format     # prettier --write (with tailwind class sorting)
```
Before finishing a change run `npx tsc -b`, `npm run lint`, and `npx prettier --check <changed paths>`. There is no test suite yet.

## Environment
`.env` (git-ignored) needs `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (read in `src/lib/supabase.ts`).

## Layout
```
src/
  app/            providers.tsx (Query, Auth, Tooltip), router.tsx, query-client.ts
  components/
    ui/           shadcn components (generated, some customised)
    common/       app-wide building blocks: UserAvatar, ConfirmDialog, LinkifiedText, ListPagination, AppText…
    layout/       MainLayout (shell), PageLayout (page header + scroll area), sidebar
  features/<name>/
    components/   feature UI
    hooks/        TanStack Query hooks + <name>-keys.ts query-key factories
    services/     Supabase calls (*.service.ts), no React
    types/ schemas/ utils/ pages/
  hooks/          shared hooks (useUser, use-in-view, use-debounce, use-media-query)
  lib/            supabase client, cn (utils.ts), format, errors, pagination, storage
  types/database.ts  generated Supabase types
```
Import with the `@/` alias (maps to `src/`).

## Conventions
- **Use shadcn components first** (Card, Dialog, Empty, Item, Field, Spinner, AlertDialog, Carousel…) instead of hand-rolled markup. Add missing ones with `npx shadcn@latest add <name>` and answer **no** to overwrite prompts: `button`, `badge`, `tabs`, `separator`, `dialog` are customised. If the CLI writes `import { cn } from "cn"`, change it to `@/lib/utils` and uninstall the stray `cn` package.
- Base UI composition uses the `render` prop, not `asChild` (e.g. `<DropdownMenuTrigger render={<Button … />}>`).
- **Keep the theme**: brown primary (oklch), brand tokens `brand-surface` `#f6f0ed`, `brand-outline` `#e8dad3`, `brand-tint` `#f1e6e0`, `brand-muted` (decorative only, too light for text), shell `bg-[#F6F0ED]`, `shadow-card`. Pages go through `PageLayout` (optional `contentClassName` for the scroll area).
- Data flow: component → hook (`useQuery`/`useMutation`, keys from `<feature>-keys.ts`) → service. Mutations show errors with `toast.add({ type: "error", description: getErrorMessage(err) })`.
- Prettier: no semicolons, double quotes, trailing commas `es5`, LF line endings. Tailwind classes are sorted by the prettier plugin, including inside `cn()` and `cva()`.
- Mobile first: check layouts at 375px; avoid nested padding layers (see `announcements-page.tsx`).
- **Buttons**: primary = filled pill at the default size (one main action per page/dialog); secondary = `variant="outline"` at the default size; icon-only = ghost. Don't use `size="sm"`/`xs` on text buttons: in this customised `button` they swap the pill for a 12px rounded rectangle.
- **Destructive actions** (delete, remove) live as the last, red item of a ⋯/gear menu, never in a dialog footer beside Save, and confirm with `ConfirmDialog`.
- **Dialogs**: one scroll area per dialog (no scrolling list inside a scrolling form; use a popover or a full-height list instead). Edit forms ask before discarding unsaved changes (`features/ministries/hooks/use-discard-guard.ts`).
- RLS-refused updates/deletes return 0 rows rather than an error: add `.select()` and throw when nothing came back (see `assertAffected` in `ministries.service.ts`).

## Migration references
- **Behaviour and data model** follow the Expo app at `../saint-laurence-app-v2` (built on the latest `../saint-laurence-db` migrations: permission keys via `get_my_permissions`, pin RPCs, JSON-envelope RPCs). When porting a feature, read v2's `src/features/<name>/api.ts` first.
- **Web layout/UX** reference only: the old JS web app on `origin/Staging`. "Requests" moved into the Configuration Center (`/requests` redirects to `/configuration`).
- Regenerate DB types from `../saint-laurence-db`:
  `supabase gen types typescript --project-id jlvgwobiapkmdetbafco > src/types/database.ts`
  Run it from Git Bash, not a PowerShell redirect: PowerShell writes UTF-16 and the file then shows as binary in git.

## Feature status
Done: auth, announcements (feed, pins, likes, inline comments, image lightbox), notifications (sidebar panel, live badge), configuration center (users, families, categories, role permissions, per-user permissions), profile (with family and feedback), ministries (ministries, groups, members, group permissions, group announcements, forms, attendance report), events (agenda, details, registration, attendance, check-in codes, series), leaders' dashboard (web only, not in v2). Not yet ported: the Excel downloads (form responses, ministry attendance report); scanning a check-in code on the web.

Dashboard (`/dashboard`, `features/dashboard/`): leaders only, on the `dashboard.view` key (Admin and Coordinator roles by default, settable per person); without it the page redirects to `/announcements`, and login and the guest page land on `/dashboard`. Everything comes from one `get_dashboard_summary` call (migration `20261214120000_add_leaders_dashboard.sql`), typed by hand in `types/dashboard.types.ts`. Its scope is the whole parish for `events.manage_all_attendance` holders, otherwise the ministries the caller coordinates plus the events they created; feedback rows need `administration.manage_feedback`, ministries without a coordinator need `ministries.manage`. Keep it to daily-actionable content, in this order: a hero with the parish illustration (`dashboard-hero.tsx`, no `PageLayout` band, like Events) holding the greeting, a one-line briefing and a coordinator's ministry chips; four headline tiles overlapping it (`headline-tiles.tsx`; `openSection` scrolls to the tile's section, focuses it and sets `data-spotlight` for two seconds, which outlines the card, or for To do lights up each row; To do's footer counts the urgent rows as "N due this week", no "oldest waiting"); Today & this week (a seven-day strip that filters by day, then event cards with registered/volunteer counts and status pills, `status-pill.tsx`, always word + icon, only for No volunteer, No registrations and Cancelled: an event with nothing to do has none; on phones the card stacks with the time as a chip); To do (`needs-attention-card.tsx`, rows from `buildAttentionRows` in `utils/dashboard.utils.ts`, which the tiles count too, most urgent first, only when there is something to do, else "All caught up"; ministries without a coordinator are assigned right here, never by going to `/ministries`: a name opens the people picker and "See all" opens `ministries-without-coordinator-dialog.tsx`, with the picker over it); Since yesterday (last 24 hours, with refresh); Attendance by month (a one-line busiest-month takeaway and a six-month registered vs present chart drawn in plain CSS, with a table view; no chart library). Colour: brown on beige throughout; amber only where something needs doing, red only for Cancelled, no green. Everything clickable shares `CLICKABLE_CARD`; the section cards themselves don't react to the pointer. Entrance motion is `motion-safe:` only.

Configuration (`/configuration`, `features/configuration/`): tabs in `?tab=`, each opened by any of its keys (Users: `manage_roles` or `manage_permissions`). Role Permissions shows a matrix when the tab is wide and one role at a time below that (`@container`). Users rows open `/configuration/users/:userId` for `manage_permissions` holders: v2's user permissions screen (role card, one switch per key, "Set just for …" + Reset, History in `?view=history`). A switch away from the role is a personal setting, back to it follows the role (`null`); the draft helpers in `utils.ts` mirror v2's. The row passes the user in router state; a direct load reads `users` (admins only under RLS).

Ministries (`/ministries`): master/detail. The left pane lists ministry cards; the right pane shows a ministry overview (`?ministryId=`: groups, coordinators) or a group (`?groupId=`: Announcements/Members tabs). Access follows `ministries.manage` (`useCanAdministerMinistries`), coordinator rows (`useCanManageMinistry`) and `get_my_group_permissions`, never `role`. Its menus all use `components/common/action-menu.tsx` (gear on page headers, ⋯ on rows; shared with Events); its people pickers use `people-picker-dialog.tsx` / `selected-people.tsx`.

The ministry overview has tabs in `?tab=` (Groups, Forms, Attendance). Attendance shows only for ministry managers holding `events.export_attendance`.
- **Forms** (`features/ministries/forms/`): the list lives in the Forms tab. The builder, answer and responses screens are full pages at `/ministries/:ministryId/forms/new`, `…/:formId/edit`, `…/:formId` and `…/:formId/responses`, which use `PageLayout`'s `back` link and `hooks/use-leave-guard.ts` (`useBlocker`) for unsaved work. Their plain logic (`schemas/`, `utils/form.utils.ts`, `utils/responses.ts`) mirrors v2's `forms/` files; `canManageForm` mirrors `private.can_manage_form`. Phone answers use v2's UK mobile rule.
- **Attendance report** (`features/ministries/attendance-report/`): one `get_ministry_attendance_report` call per year. Its JSON shape is typed by hand in `types/report.types.ts`.

Notifications (`features/notifications/`): Staging's layout with v2's behaviour (v2's `features/notifications/`). No browser push. Desktop: a "Notifications" pill with a red unread count above the profile pill opens the feed in a popover beside the sidebar. Phones: a bell in the top bar opens a sheet. Both popups render `notifications-panel.tsx`: rows from `user_notifications` (expired rows hidden, a null `is_read` counts as unread), grouped Today / Yesterday / This Week / Earlier, loading more on scroll. Each row has a ⋯ menu (Mark as read, Delete). The header menu has Mark all as read and Clear all; the Clear all confirm renders outside the popup. Clicking a row marks it read and goes to `hrefForNotification` (`utils/notification-routes.ts`, v2's routes as web URLs); comments and group posts look up the post's `group_id` first, so they open under `/ministries?groupId=&announcementId=`. `useNotificationsRealtime` (mounted in `MainLayout`) invalidates `notificationKeys.all` on any change to the user's rows.

Announcement components read `AnnouncementScopeContext` (`features/announcements/context/announcement-scope.ts`): the parish feed is the default; a group wraps its tab in a group scope so the same card, composer, pin dialog and comments follow that group's switches.

Events (`/events`, `features/events/`): the old Staging `/events` and `/schedule` pages merged into one, as in v2 (`/schedule` redirects, mapping `?event=&year=&month=`). Layout follows Staging's Scheduler (`origin/Staging:src/pages/Schedule.jsx`): master/detail with no `PageLayout` header band (the title and Create event head the left pane through `EventList`'s `header` slot, so the right panel takes the full height), the left pane (`event-list.tsx`) is search (`?q=`) beside a Show dropdown (`?filter=`), then a month stepper whose label opens a month grid with "Go to this month" (`month-picker.tsx`, `?month=yyyy-MM`), then the events under a sticky heading per day (Today, Tomorrow…), one `event-card.tsx` each with the time in its own column; the right pane is an outlined panel with one event (`?eventId=`) as a single scrolling page, no tabs (an old `?tab=` is dropped), and `?view=attendance` swaps it for the attendance list. Everyone gets the same page; tools come from the `events.*` keys and the `can_edit_event` / `can_manage_event_attendance` RPCs, never `role`. Organisers get v2's Admin Dashboard near the top (`admin-dashboard.tsx`: Open Attendance, Event QR Code, Download Sheet, Configure Event tiles, each on its own permission) and the volunteers; Open Attendance opens `attendance-view.tsx` (slim header with Add people, then `attendance-section.tsx`: totals and search pinned above the list, one card per family with Parent(s)/Guardian(s) and Children rows as v2's attendance card: Present | Absent switch, then Time in / Time out chips, each opening `edit-times-dialog.tsx` for just that time on `time-wheel-picker.tsx`, a fixed-up version of Staging's poll time picker; the family name is only for screen readers). Everyone registers from the Register button in the "RSVP List" (v2's "RVSP List", typo fixed) (disabled, with the reason, once the event is past or cancelled); Add Attendee's Add Record Manually tab follows v2's manual record form (Parents / Children, Add Parent, Add Child). The ⚙ menu holds edit, cancel and delete. Events is sized for older users: 16px body text, 44px+ targets, labelled buttons over icon-only ones, no fading by opacity; labels use v2's wording and casing (Staging's where v2 has none), except these web ones: Present/Absent, Time in/Time out, Total registered/attended/pending. Create/edit are full pages (`/events/new`, `/events/:eventId/edit`, `/events/series/:seriesId/edit` with a review step). Their Event Name box keeps Staging's quick access dropdown (`quick-access-events.tsx`, the `quick_access_events` table, not in v2): a saved event fills the name, visibility, time and category; the series page has none. Event dates and times are Europe/London wall-clock values: use `utils/event-dates.ts` (`londonToday`, `hasEventStarted`), not the browser's "today". Check-in codes are signed tokens from the QR RPCs, drawn with `qrcode`; the household and attendance shapes from jsonb RPCs are typed by hand in `types/attendance.types.ts`.

Profile (`/profile`, `features/profile/`): v2's Profile tab.
- Layout: as Staging's profile, a parish cover across the top with the avatar overlapping it, the name, email, role and Edit Profile (`profile-cover.tsx`), then the settings groups stacked below in one narrower column, built from `settings-group.tsx` / `settings-row.tsx`. The groups are About You (Family, Ethnicity, Gender, Birth Month & Year), Management, Notification Preferences, Help & Support and Account Settings.
- Management rows each follow their own permission key, never `role`. They link to `/configuration?tab=` (the Configuration Center reads its tab from the URL) and to the inbox.
- Sub-flows are dialogs (`form-dialog.tsx` shell); Family is a full page at `/profile/family`.
- Profile pictures are stored as bare paths in `Uroboros/profile_picture/`, cropped to a 512px JPEG first. Edits also update `users` and the linked `parents` row, as in v2.
- Feedback (`features/feedbacks/`) is v2's feedback + feature-request model:
  - Members send from Help & Support and follow replies at `/profile/submissions`.
  - Holders of `administration.manage_feedback` review at `/profile/feedback-inbox`, setting status and reply together. Both are master/detail with `?tab=&kind=&id=`.
  - `/feedbacks` redirects to the inbox. Inserts use `source: "web_app"`.
  - Attachments go to the private `submission-attachments` bucket and are shown via signed URLs.
  - The public guest `/feedback` page under `features/auth` is separate and still unwired.

