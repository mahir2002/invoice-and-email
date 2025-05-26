import { NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/server-db"
import { requireAuth } from "@/lib/server-auth"

// Update user role (admin only)
export async function PUT(request: NextRequest) {
  try {
    // Check if the current user is an admin
    const currentUser = await requireAuth()
    if (currentUser.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Unauthorized - Admin access required" },
        { status: 403 }
      )
    }

    // Get the role change request data
    const { userId, newRole } = await request.json()

    // Validate the new role
    if (!["admin", "manager", "user"].includes(newRole)) {
      return NextResponse.json(
        { success: false, message: "Invalid role specified" },
        { status: 400 }
      )
    }

    // Update the user's role in the database
    await query("UPDATE users SET role = ? WHERE id = ?", [newRole, userId])

    return NextResponse.json({ success: true, message: "User role updated successfully" })
  } catch (error) {
    console.error("Error updating user role:", error)
    return NextResponse.json(
      { success: false, message: "Failed to update user role" },
      { status: 500 }
    )
  }
}

// Get all users with their roles (admin only)
export async function GET(request: NextRequest) {
  try {
    // Check if the current user is an admin
    const currentUser = await requireAuth()
    if (currentUser.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Unauthorized - Admin access required" },
        { status: 403 }
      )
    }

    // Get all users
    const users = await query("SELECT id, name, email, role FROM users ORDER BY name")

    return NextResponse.json({ success: true, users })
  } catch (error) {
    console.error("Error fetching users:", error)
    return NextResponse.json(
      { success: false, message: "Failed to fetch users" },
      { status: 500 }
    )
  }
} 