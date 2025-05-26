import { NextRequest, NextResponse } from "next/server"
import { initializeDatabase, healthCheck } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    console.log("Setting up database...")
    
    // Initialize database and tables
    await initializeDatabase()
    
    // Verify setup with health check
    const isHealthy = await healthCheck()
    
    if (isHealthy) {
      return NextResponse.json({
        success: true,
        message: "Database setup completed successfully"
      })
    } else {
      return NextResponse.json({
        success: false,
        message: "Database setup completed but health check failed"
      }, { status: 500 })
    }
  } catch (error) {
    console.error("Database setup error:", error)
    return NextResponse.json({
      success: false,
      message: "Failed to setup database",
      error: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 })
  }
}
