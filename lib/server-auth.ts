import { cookies } from "next/headers"
import { verifyToken } from "@/lib/auth"
import "server-only"

// Define User interface locally to avoid import issues
interface User {
  id: number;
  email: string;
  name: string;
  role: 'admin' | 'manager' | 'user';
  subscription: 'free' | 'basic' | 'pro' | 'enterprise';
  created_at?: string;
}

// Server-only version of getCurrentUser
export async function getCurrentUser(): Promise<User | null> {
  try {
    const cookieStore = await cookies()
    const authToken = cookieStore.get('auth_token')
    
    if (!authToken) {
      return null
    }

    return verifyToken(authToken.value)
  } catch (error) {
    console.error("Error getting current user:", error)
    return null
  }
}

// Server-only version of requireAuth
export async function requireAuth(): Promise<User> {
  const user = await getCurrentUser()
  
  if (!user) {
    throw new Error('Authentication required')
  }
  
  return user
}

// Check if a user has the required role (server-side)
export async function requireRole(requiredRoles: string[]): Promise<User | null> {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return null
    }
    
    if (requiredRoles.includes(user.role)) {
      return user
    }
    
    return null
  } catch (error) {
    console.error("Error in requireRole:", error)
    return null
  }
} 