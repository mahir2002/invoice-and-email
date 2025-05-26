import { SettingsClient } from "./SettingsClient"
import { getCurrentUser } from "@/lib/server-auth"

export default async function SettingsPage() {
  // Get the current user (will be real user if token exists, mock user as fallback)
  const user = await getCurrentUser()
  
  // Add additional fields that might be needed for settings
  const userWithExtendedData = {
    ...user,
    company: (user as any).company || "Demo Company",
    phone: (user as any).phone || "+1-555-0123"
  }
  
  return <SettingsClient userData={userWithExtendedData} />
} 