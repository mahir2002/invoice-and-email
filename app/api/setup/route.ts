import { NextResponse } from "next/server"
import { initializeDatabase } from "@/lib/db"

export async function GET() {
  try {
    await initializeDatabase()
    return NextResponse.json({ 
      success: true, 
      message: "Database initialized successfully" 
    })
  } catch (error) {
    console.error("Setup error:", error)
    return NextResponse.json(
      { success: false, message: "Setup failed", error: String(error) },
      { status: 500 }
    )
  }
}
