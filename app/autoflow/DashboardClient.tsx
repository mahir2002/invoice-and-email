"use client"

import type React from "react"
import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { BarChart3, FileText, Mail, Settings, Menu, Home, Users, Clock, Bot, Calendar, LogOut, CalendarClock, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ModeToggle } from "@/components/mode-toggle"
import { useMobile } from "@/hooks/use-mobile"
import { useToast } from "@/components/ui/use-toast"
import { cn } from "@/lib/utils"

// Role Badge Component
function RoleBadge({ role }: { role: string }) {
  const getBadgeStyle = () => {
    switch(role) {
      case 'admin':
        return 'bg-red-100 text-red-900 dark:bg-red-900/20 dark:text-red-300 border border-red-200 dark:border-red-800';
      case 'manager':
        return 'bg-blue-100 text-blue-900 dark:bg-blue-900/20 dark:text-blue-300 border border-blue-200 dark:border-blue-800';
      default:
        return 'bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-gray-100 border border-gray-200 dark:border-gray-700';
    }
  };

  return (
    <span className={cn(
      'px-2 py-1 text-xs font-semibold rounded-full',
      getBadgeStyle()
    )}>
      {role}
    </span>
  );
}

export function DashboardLayoutClient({
  user,
  children,
}: {
  user: any;
  children: React.ReactNode;
}) {
  const router = useRouter()
  const pathname = usePathname()
  const isMobile = useMobile()
  const [isOpen, setIsOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const { toast } = useToast()

  // Close mobile nav when path changes
  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  // Add click outside handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.user-menu-container')) {
        setShowUserMenu(false);
      }
    };

    if (showUserMenu) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [showUserMenu]);

  const handleLogout = async () => {
    // Since authentication is disabled, just redirect to home
    router.push("/")
  }

  const navigation = [
    { name: "Dashboard", href: "/autoflow", icon: Home },
    { name: "AI Assistant", href: "/autoflow/ai", icon: Bot, highlight: true },
    { name: "Invoices", href: "/autoflow/invoices", icon: FileText },
    { name: "Bookings", href: "/autoflow/bookings", icon: Calendar },
    { name: "Email Templates", href: "/autoflow/email-templates", icon: Mail },
    { name: "Scheduled Emails", href: "/autoflow/scheduled-emails", icon: CalendarClock },
    { name: "Bulk Email Sender", href: "/autoflow/bulk-email", icon: Mail },
    { name: "Clients", href: "/autoflow/clients", icon: Users },
    { name: "Automation", href: "/autoflow/automation", icon: Clock },
    { name: "Settings", href: "/autoflow/settings", icon: Settings },
  ]

  const NavLinks = () => (
    <>
      <div className="flex h-14 items-center border-b px-4">
        <Link href="/autoflow" className="flex items-center gap-2 font-semibold text-foreground">
          <span className="h-6 w-6 rounded-md bg-primary text-xs font-bold text-primary-foreground flex items-center justify-center">
            AF
          </span>
          <span className="font-bold">AutoFlow</span>
        </Link>
      </div>
      <div className="flex-1 overflow-auto py-2">
        <nav className="grid items-start px-2 text-sm font-medium">
          {/* Home Link to Business Hub */}
          <Link
            href="/dashboard"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-foreground/80 hover:bg-muted hover:text-foreground transition-all border-b border-border mb-2 font-medium"
          >
            <ArrowLeft className="h-4 w-4" />
            Business Hub
          </Link>
          
          {navigation.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all font-medium ${
                  isActive 
                    ? "bg-muted text-foreground font-semibold shadow-sm" 
                    : item.highlight 
                      ? "text-primary font-semibold hover:bg-muted hover:text-foreground"
                      : "text-foreground/70 hover:bg-muted hover:text-foreground"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.name}
              </Link>
            )
          })}
        </nav>
      </div>
    </>
  )

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:px-6">
        {isMobile && (
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="shrink-0 md:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 sm:max-w-none bg-background">
              <NavLinks />
            </SheetContent>
          </Sheet>
        )}

        <div className="flex flex-1 items-center justify-end gap-4">
          <ModeToggle />
          <div className="relative user-menu-container">
            <Button
              variant="ghost"
              className="flex items-center gap-2 px-2 text-foreground hover:text-foreground"
              onClick={(e) => {
                e.stopPropagation();
                setShowUserMenu(!showUserMenu);
              }}
            >
              <Avatar className="h-8 w-8">
                <AvatarImage src="/placeholder.svg" alt={user?.name || "User"} />
                <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                  {user?.name?.charAt(0) || "U"}
                  {user?.name?.split(" ")[1]?.charAt(0) || ""}
                </AvatarFallback>
              </Avatar>
              <span className="hidden md:inline-flex font-medium">{user?.name || "User"}</span>
            </Button>

            {showUserMenu && (
              <div className="absolute right-0 top-full mt-2 w-56 rounded-md border bg-popover p-1 text-popover-foreground shadow-lg z-50">
                <div className="px-2 py-1.5 text-sm font-semibold flex items-center justify-between text-foreground">
                  {user?.name || "User"}
                  {user?.role && <RoleBadge role={user.role} />}
                </div>
                <div className="px-2 py-0.5 text-xs text-foreground/70 font-medium">{user?.email || "user@example.com"}</div>
                <div className="h-px bg-border my-1" />
                <Link
                  href="/autoflow/settings"
                  className="flex w-full items-center px-2 py-1.5 text-sm hover:bg-muted rounded-sm cursor-pointer text-foreground font-medium"
                  onClick={() => setShowUserMenu(false)}
                >
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </Link>
                <button
                  type="button"
                  className="flex w-full items-center px-2 py-1.5 text-sm hover:bg-muted rounded-sm cursor-pointer text-red-500 hover:text-red-600 font-medium"
                  onClick={() => {
                    handleLogout();
                    setShowUserMenu(false);
                  }}
                  disabled={isLoggingOut}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  {isLoggingOut ? "Logging out..." : "Logout"}
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        {!isMobile && (
          <div className="hidden border-r bg-background md:block md:w-72">
            <NavLinks />
          </div>
        )}
        <main className="flex-1 bg-background">
          {children}
        </main>
      </div>
    </div>
  )
} 