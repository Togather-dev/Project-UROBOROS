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

## Migration references
- **Behaviour and data model** follow the Expo app at `../saint-laurence-app-v2` (built on the latest `../saint-laurence-db` migrations: permission keys via `get_my_permissions`, pin RPCs, JSON-envelope RPCs). When porting a feature, read v2's `src/features/<name>/api.ts` first.
- **Web layout/UX** reference only: the old JS web app on `origin/Staging`. "Requests" moved into the Configuration Center (`/requests` redirects to `/configuration`).
- Regenerate DB types from `../saint-laurence-db`:
  `supabase gen types typescript --project-id jlvgwobiapkmdetbafco > src/types/database.ts`
  Run it from Git Bash, not a PowerShell redirect: PowerShell writes UTF-16 and the file then shows as binary in git.

## Feature status
Done: auth, announcements (feed, pins, likes, inline comments, image lightbox), configuration center (users, families, categories, role permissions), feedbacks. Placeholders: ministries, events.
