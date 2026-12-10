import { useState } from "react"
import { NavLink } from "react-router-dom"
import { Icon } from "@iconify/react"
import type { Profile } from "@/types/user.types"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { useLogout } from "@/features/auth/hooks/use-logout"

const navItems = [
  {
    label: "Announcements",
    to: "/announcements",
    icon: "mingcute:announcement-line",
    activeIcon: "mingcute:announcement-fill",
  },
  {
    label: "Ministries",
    to: "/ministries",
    icon: "mingcute:church-line",
    activeIcon: "mingcute:church-fill",
  },
  {
    label: "Events",
    to: "/events",
    icon: "mingcute:calendar-2-line",
    activeIcon: "mingcute:calendar-2-fill",
  },
  {
    label: "Requests",
    to: "/requests",
    icon: "mingcute:task-2-line",
    activeIcon: "mingcute:task-2-fill",
  },
  {
    label: "Feedbacks",
    to: "/feedbacks",
    icon: "mingcute:message-3-line",
    activeIcon: "mingcute:message-3-fill",
  },
]

interface SideBarProps {
  user?: Profile
}

export default function Sidebar({ user }: SideBarProps) {
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)
  const { mutate: signOut, isPending: isSigningOut } = useLogout()

  return (
    <>
      {/* Mobile navigation */}
      <div className="flex shrink-0 items-center justify-between px-4 py-3 md:hidden">
        <div className="flex min-w-0 items-center gap-x-1">
          <h1 className="shrink-0 text-lg font-medium text-primary">
            Welcome,
          </h1>
          <p className="truncate text-lg font-bold text-primary">{`${user?.first_name} ${user?.last_name}`}</p>
        </div>

        <Sheet open={isMobileNavOpen} onOpenChange={setIsMobileNavOpen}>
          <SheetTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                className="ml-2 text-primary"
              />
            }
          >
            <Icon
              icon="mingcute:menu-line"
              aria-hidden="true"
              className="size-5"
            />
            <span className="sr-only">Open navigation menu</span>
          </SheetTrigger>

          <SheetContent side="right">
            <SheetHeader className="pr-12">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <SheetDescription className="sr-only">
                Choose a page to visit.
              </SheetDescription>
            </SheetHeader>

            <Navigation
              className="flex flex-1 flex-col gap-2 px-4"
              onNavigate={() => setIsMobileNavOpen(false)}
            />

            <SheetFooter>
              <ProfileMenu
                user={user}
                isSigningOut={isSigningOut}
                onSignOut={() => signOut()}
              />
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop sidebar */}
      <aside className="hidden shrink-0 flex-col px-4 py-3 md:flex md:h-full md:w-64">
        <div>
          <h1 className="text-xl font-medium text-primary">Welcome,</h1>
          <p className="text-3xl font-bold text-primary">{`${user?.first_name} ${user?.last_name}`}</p>
        </div>

        <Navigation className="mt-16 flex flex-1 flex-col gap-2" />

        <ProfileMenu
          user={user}
          isSigningOut={isSigningOut}
          onSignOut={() => signOut()}
        />
      </aside>
    </>
  )
}

interface NavigationProps {
  className?: string
  onNavigate?: () => void
}

function Navigation({ className, onNavigate }: NavigationProps) {
  return (
    <nav className={className}>
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === "/dashboard"}
          className={({ isActive }) =>
            `flex items-center gap-x-2 rounded-full px-6 py-2.5 text-lg font-normal transition-colors ${
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-primary hover:bg-secondary"
            }`
          }
          onClick={onNavigate}
        >
          {({ isActive }) => (
            <>
              <Icon
                icon={isActive ? item.activeIcon : item.icon}
                width={24}
                aria-hidden="true"
              />

              <span>{item.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}

interface ProfileMenuProps {
  user?: Profile
  isSigningOut: boolean
  onSignOut: () => void
}

function ProfileMenu({ user, isSigningOut, onSignOut }: ProfileMenuProps) {
  const fullName =
    user?.full_name ||
    [user?.first_name, user?.last_name].filter(Boolean).join(" ") ||
    "User"
  const initials = fullName
    .split(" ")
    .map((name) => name[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
  const role = user?.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
    : "Member"

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            className="h-11 w-full justify-start gap-2 rounded-full border-0 bg-background p-2 text-primary shadow-sm ring-1 ring-border/70 hover:bg-background/80"
          />
        }
        aria-label="Open profile menu"
      >
        <ProfileAvatar user={user} fullName={fullName} initials={initials} />
        <span className="min-w-0 flex-1 truncate text-left text-sm font-medium">
          {fullName}
        </span>
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Icon
            icon="mingcute:up-line"
            className="size-6 transition-transform group-aria-expanded/button:rotate-180"
            aria-hidden="true"
          />
        </span>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        side="top"
        align="start"
        sideOffset={8}
        className="w-(--anchor-width) rounded-2xl p-2"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center gap-3 p-2">
            <ProfileAvatar
              user={user}
              fullName={fullName}
              initials={initials}
            />
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-foreground">
                {fullName}
              </span>
              <span className="block text-xs font-normal text-muted-foreground">
                {role}
              </span>
            </span>
          </DropdownMenuLabel>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            variant="destructive"
            className="cursor-pointer px-3 py-2"
            disabled={isSigningOut}
            onClick={onSignOut}
          >
            <Icon
              icon={
                isSigningOut ? "mingcute:loading-3-fill" : "mingcute:exit-line"
              }
              className={isSigningOut ? "animate-spin" : undefined}
              aria-hidden="true"
            />
            <span>{isSigningOut ? "Signing out..." : "Sign out"}</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

interface ProfileAvatarProps {
  user?: Profile
  fullName: string
  initials: string
}

function ProfileAvatar({ user, fullName, initials }: ProfileAvatarProps) {
  return (
    <Avatar>
      {user?.profile_picture_url && (
        <AvatarImage src={user.profile_picture_url} alt={fullName} />
      )}
      <AvatarFallback className="bg-primary/10 font-semibold text-primary">
        {initials}
      </AvatarFallback>
    </Avatar>
  )
}
