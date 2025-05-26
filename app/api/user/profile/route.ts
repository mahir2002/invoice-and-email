import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/server-auth";

/**
 * GET /api/user/profile
 * Returns the current user's profile data including name, email, etc.
 */
export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth();
    
    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Error getting profile" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const { name, email } = body;

    if (!name || !email) {
      return NextResponse.json(
        { success: false, message: "Name and email are required" },
        { status: 400 }
      );
    }

    // Since this is a demo without real database updates for user profile,
    // we'll just return success with the submitted data
    return NextResponse.json({
      success: true,
      message: "Profile updated successfully (demo mode)",
      user: {
        id: user.id,
        name,
        email,
        role: user.role
      }
    });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update profile" },
      { status: 500 }
    );
  }
} 