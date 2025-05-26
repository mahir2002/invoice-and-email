import { NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/lib/server-auth"
import { query } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    // Require authentication
    const user = await requireAuth()
    
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      )
    }

    // Get total revenue
    const revenueResult = await query(
      "SELECT COALESCE(SUM(total), 0) as total_revenue FROM invoices WHERE created_by = ? AND status != 'draft'",
      [user.id]
    )
    const totalRevenue = (revenueResult as any[])[0]?.total_revenue || 0

    // Get monthly revenue (current month)
    const currentMonth = new Date().getMonth() + 1
    const currentYear = new Date().getFullYear()
    
    const monthlyRevenueResult = await query(
      `SELECT COALESCE(SUM(total), 0) as monthly_revenue 
       FROM invoices 
       WHERE created_by = ? 
       AND status != 'draft' 
       AND MONTH(issue_date) = ? 
       AND YEAR(issue_date) = ?`,
      [user.id, currentMonth, currentYear]
    )
    const monthlyRevenue = (monthlyRevenueResult as any[])[0]?.monthly_revenue || 0

    // Get active clients (clients with invoices this year)
    const clientsResult = await query(
      `SELECT COUNT(DISTINCT client_id) as active_clients 
       FROM invoices 
       WHERE created_by = ? 
       AND YEAR(issue_date) = ?`,
      [user.id, currentYear]
    )
    const activeClients = (clientsResult as any[])[0]?.active_clients || 0

    // Get pending invoices
    const pendingResult = await query(
      `SELECT COUNT(*) as count, COALESCE(SUM(total), 0) as total 
       FROM invoices 
       WHERE created_by = ? 
       AND status IN ('draft', 'sent')`,
      [user.id]
    )
    const pendingInvoices = {
      count: (pendingResult as any[])[0]?.count || 0,
      total: (pendingResult as any[])[0]?.total || 0
    }

    // Calculate collection rate (paid invoices vs total invoices)
    const paidResult = await query(
      "SELECT COUNT(*) as paid_count FROM invoices WHERE created_by = ? AND status = 'paid'",
      [user.id]
    )
    const totalResult = await query(
      "SELECT COUNT(*) as total_count FROM invoices WHERE created_by = ? AND status != 'draft'",
      [user.id]
    )
    
    const paidCount = (paidResult as any[])[0]?.paid_count || 0
    const totalCount = (totalResult as any[])[0]?.total_count || 0
    const collectionRate = totalCount > 0 ? Math.round((paidCount / totalCount) * 100) : 0

    // Get recent invoices
    const recentInvoicesResult = await query(
      `SELECT i.id, i.invoice_number, c.name as client_name, i.total, i.status, i.due_date
       FROM invoices i
       LEFT JOIN clients c ON i.client_id = c.id
       WHERE i.created_by = ?
       ORDER BY i.created_at DESC
       LIMIT 5`,
      [user.id]
    )

    // Get upcoming appointments
    const upcomingAppointmentsResult = await query(
      `SELECT b.id, b.title, c.name as client_name, b.start_time, b.end_time, b.location, b.status
       FROM bookings b
       LEFT JOIN clients c ON b.client_id = c.id
       WHERE b.created_by = ? 
       AND b.status NOT IN ('cancelled', 'completed')
       ORDER BY b.start_time ASC
       LIMIT 5`,
      [user.id]
    )

    const stats = {
      totalRevenue: Number(totalRevenue),
      monthlyRevenue: Number(monthlyRevenue),
      activeClients: Number(activeClients),
      pendingInvoices,
      collectionRate,
      recentInvoices: recentInvoicesResult as any[],
      upcomingAppointments: upcomingAppointmentsResult as any[]
    }

    // Generate monthly goals
    const monthlyGoals = {
      revenue: {
        target: 10000,
        current: Number(monthlyRevenue),
        progress: Math.round((Number(monthlyRevenue) / 10000) * 100)
      },
      invoices: {
        target: 50,
        current: totalCount,
        progress: Math.round((totalCount / 50) * 100)
      },
      clients: {
        target: 25,
        current: Number(activeClients),
        progress: Math.round((Number(activeClients) / 25) * 100)
      }
    }

    return NextResponse.json({
      success: true,
      stats,
      monthlyGoals
    })

  } catch (error) {
    console.error("Dashboard stats error:", error)
    return NextResponse.json(
      { 
        success: false, 
        message: "Failed to fetch dashboard statistics",
        error: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    )
  }
} 