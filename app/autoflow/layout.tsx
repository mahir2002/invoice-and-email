import type { Metadata } from "next"
import { DashboardLayoutClient } from "./DashboardClient"
import { getCurrentUser } from "@/lib/server-auth"

export const metadata: Metadata = {
  title: "AutoFlow - Business Automation Platform",
  description: "Streamline your business with AI-powered invoice management, client tracking, and automation tools.",
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Get the current user (will be real user if token exists, mock user as fallback)
  const user = await getCurrentUser()
  
  return <DashboardLayoutClient user={user}>{children}</DashboardLayoutClient>
} 