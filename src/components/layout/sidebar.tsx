import { useState } from "react"
import { Link, NavLink } from "react-router-dom"
import { Icon } from "@iconify/react"
import type { Profile } from "@/types/user.types"
import { UserAvatar } from "@/components/common/UserAvatar"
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
import {
  MobileNotificationsButton,
  SidebarNotificationsButton,
} from "@/features/notifications/components/notifications-button"
import { useNavItems } from "@/components/layout/use-nav-items"
import { fullName as formatFullName } from "@/lib/format"
import { cn } from "@/lib/utils"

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

        <div className="ml-2 flex shrink-0 items-center gap-1">
          <MobileNotificationsButton />

          <Sheet open={isMobileNavOpen} onOpenChange={setIsMobileNavOpen}>
            <SheetTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-lg"
                  className="text-primary"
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
                  onNavigate={() => setIsMobileNavOpen(false)}
                />
                <DevelopedBy />
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Desktop sidebar */}
      <aside className="hidden shrink-0 flex-col px-4 py-3 md:flex md:h-full md:w-64">
        <div>
          <h1 className="text-xl font-medium text-primary">Welcome,</h1>
          <p className="text-3xl font-bold text-primary">{`${user?.first_name} ${user?.last_name}`}</p>
        </div>

        <Navigation className="mt-16 flex flex-1 flex-col gap-2" />

        <SidebarNotificationsButton />

        <ProfileMenu
          user={user}
          isSigningOut={isSigningOut}
          onSignOut={() => signOut()}
        />
        <DevelopedBy className="mt-3" />
      </aside>
    </>
  )
}

function DevelopedBy({ className }: { className?: string }) {
  return (
    <p
      className={cn(
        "px-2 text-center text-xs text-muted-foreground",
        className
      )}
    >
      Developed by{" "}
      <a
        href="http://a2kgroup.org"
        target="_blank"
        rel="noopener noreferrer"
        className="hover:underline"
      >
        A2K Group Corporation
      </a>{" "}
      © {new Date().getFullYear()}
    </p>
  )
}

interface NavigationProps {
  className?: string
  onNavigate?: () => void
}

function Navigation({ className, onNavigate }: NavigationProps) {
  const navItems = useNavItems()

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
  /** Closes the mobile sheet when My Profile is chosen. */
  onNavigate?: () => void
}

function ProfileMenu({
  user,
  isSigningOut,
  onSignOut,
  onNavigate,
}: ProfileMenuProps) {
  // First and last name, not `full_name`, which isn't kept in step on edits.
  const fullName = formatFullName(user, "User")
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
        <UserAvatar person={user} />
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
            <UserAvatar person={user} />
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
            className="cursor-pointer px-3 py-2"
            render={<Link to="/profile" />}
            onClick={onNavigate}
          >
            <Icon icon="mingcute:user-3-line" aria-hidden="true" />
            <span>My Profile</span>
          </DropdownMenuItem>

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
