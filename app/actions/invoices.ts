"use server"

import { query, transaction } from "@/lib/db"
import { requireAuth } from "@/lib/server-auth"
import { trackUsage } from "@/lib/subscription-limits"

export type InvoiceItem = {
  id?: number
  description: string
  quantity: number
  rate: number
  amount: number
}

export type Invoice = {
  id: number
  invoice_number: string
  client_id: number
  client_name?: string
  client_email?: string
  issue_date: string
  due_date: string
  subtotal: number
  tax_rate: number
  tax_amount: number
  total: number
  status: "draft" | "sent" | "viewed" | "paid" | "overdue"
  notes?: string
  created_at: string
  items?: InvoiceItem[]
}

export async function getInvoices() {
  const user = await requireAuth()

  try {
    const invoices = (await query(
      `
      SELECT i.*, c.name as client_name, c.email as client_email
      FROM invoices i
      JOIN clients c ON i.client_id = c.id
      WHERE i.created_by = ?
      ORDER BY i.created_at DESC
    `,
      [user.id],
    )) as any[]

    return { success: true, invoices }
  } catch (error) {
    console.error("Get invoices error:", error)
    return { success: false, message: "Failed to fetch invoices" }
  }
}

export async function getInvoice(id: number) {
  const user = await requireAuth()

  try {
    // Get invoice details
    const invoices = (await query(
      `
      SELECT i.*, c.name as client_name, c.email as client_email
      FROM invoices i
      JOIN clients c ON i.client_id = c.id
      WHERE i.id = ? AND i.created_by = ?
    `,
      [id, user.id],
    )) as any[]

    if (invoices.length === 0) {
      return { success: false, message: "Invoice not found" }
    }

    const invoice = invoices[0]

    // Get invoice items
    const items = await query("SELECT * FROM invoice_items WHERE invoice_id = ?", [id])

    invoice.items = items

    return { success: true, invoice }
  } catch (error) {
    console.error("Get invoice error:", error)
    return { success: false, message: "Failed to fetch invoice" }
  }
}

export async function createInvoice(data: {
  invoice_number: string
  client_id: number
  issue_date: string
  due_date: string
  subtotal: number
  tax_rate: number
  tax_amount: number
  total: number
  notes?: string
  items: InvoiceItem[]
}) {
  const user = await requireAuth()

  try {
    // Use the new transaction function
    const results = await transaction([
      {
        sql: `INSERT INTO invoices 
        (invoice_number, client_id, issue_date, due_date, subtotal, tax_rate, tax_amount, total, notes, created_by) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        params: [
          data.invoice_number,
          data.client_id,
          data.issue_date,
          data.due_date,
          data.subtotal,
          data.tax_rate,
          data.tax_amount,
          data.total,
          data.notes || null,
          user.id,
        ]
      },
      // Create invoice items queries
      ...data.items.map(item => ({
        sql: `INSERT INTO invoice_items 
        (invoice_id, description, quantity, rate, amount) 
        VALUES (LAST_INSERT_ID(), ?, ?, ?, ?)`,
        params: [item.description, item.quantity, item.rate, item.amount]
      }))
    ])

    const invoiceId = (results[0] as any).insertId

    // Track invoice creation for usage limits
    await trackUsage(user.id, 'invoice', 1)

    return {
      success: true,
      message: "Invoice created successfully",
      invoiceId,
    }
  } catch (error) {
    console.error("Create invoice error:", error)
    return { success: false, message: "Failed to create invoice" }
  }
}

export async function updateInvoice(
  id: number,
  data: {
    invoice_number: string
    client_id: number
    issue_date: string
    due_date: string
    subtotal: number
    tax_rate: number
    tax_amount: number
    total: number
    status?: "draft" | "sent" | "viewed" | "paid" | "overdue"
    notes?: string
    items: InvoiceItem[]
  },
) {
  const user = await requireAuth()

  try {
    // Use the new transaction function
    await transaction([
      {
        sql: `UPDATE invoices SET 
        invoice_number = ?, client_id = ?, issue_date = ?, due_date = ?, 
        subtotal = ?, tax_rate = ?, tax_amount = ?, total = ?, 
        ${data.status ? "status = ?," : ""} notes = ?
        WHERE id = ? AND created_by = ?`,
        params: [
          data.invoice_number,
          data.client_id,
          data.issue_date,
          data.due_date,
          data.subtotal,
          data.tax_rate,
          data.tax_amount,
          data.total,
          ...(data.status ? [data.status] : []),
          data.notes || null,
          id,
          user.id,
        ]
      },
      {
        sql: "DELETE FROM invoice_items WHERE invoice_id = ?",
        params: [id]
      },
      // Create new invoice items
      ...data.items.map(item => ({
        sql: `INSERT INTO invoice_items 
        (invoice_id, description, quantity, rate, amount) 
        VALUES (?, ?, ?, ?, ?)`,
        params: [id, item.description, item.quantity, item.rate, item.amount]
      }))
    ])

    return { success: true, message: "Invoice updated successfully" }
  } catch (error) {
    console.error("Update invoice error:", error)
    return { success: false, message: "Failed to update invoice" }
  }
}

export async function updateInvoiceStatus(id: number, status: "draft" | "sent" | "viewed" | "paid" | "overdue") {
  const user = await requireAuth()

  try {
    await query("UPDATE invoices SET status = ? WHERE id = ? AND created_by = ?", [status, id, user.id])

    return { success: true, message: "Invoice status updated successfully" }
  } catch (error) {
    console.error("Update invoice status error:", error)
    return { success: false, message: "Failed to update invoice status" }
  }
}

/**
 * Mark an invoice as paid
 */
export async function markInvoiceAsPaid(id: number) {
  return updateInvoiceStatus(id, "paid");
}

/**
 * Send a reminder email for an invoice
 */
export async function sendInvoiceReminder(id: number, customMessage?: string) {
  const user = await requireAuth()

  try {
    // Get invoice details with client information
    const invoices = (await query(
      `SELECT i.*, c.name as client_name, c.email as client_email
      FROM invoices i
      JOIN clients c ON i.client_id = c.id
      WHERE i.id = ? AND i.created_by = ?`,
      [id, user.id],
    )) as any[]

    if (invoices.length === 0) {
      return { success: false, message: "Invoice not found" }
    }

    const invoice = invoices[0]
    
    // Check if client has an email
    if (!invoice.client_email) {
      return { success: false, message: "Client does not have an email address" }
    }

    // Import formatCurrency function
    const { formatCurrency } = await import('@/lib/utils')
    
    // Get currency from user settings or default to GBP
    const currency = 'GBP' // TODO: Get from user settings

    // Format dates for the email
    const formatDate = (dateString: string) => {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    }

    // Create reminder email content
    const reminderContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #eee; border-radius: 5px; overflow: hidden;">
        <div style="background-color: #f0f0f0; padding: 20px; display: flex; justify-content: space-between; align-items: center;">
          <div style="font-size: 22px; font-weight: bold; color: #2962ff;">${user.name || 'Your Service Provider'}</div>
          <div style="text-align: right;">
            <div style="font-size: 24px; font-weight: bold; color: #2962ff;">PAYMENT REMINDER</div>
            <div style="color: #505050;">#${invoice.invoice_number}</div>
          </div>
        </div>
        
        <div style="padding: 30px;">
          <div style="margin-bottom: 20px;">
            <p>Dear ${invoice.client_name},</p>
            
            <p>This is a friendly reminder that your invoice #${invoice.invoice_number} for the amount of ${formatCurrency(Number(invoice.total), currency)} is currently outstanding${invoice.due_date ? ` and was due on ${formatDate(invoice.due_date)}` : ''}.</p>
          </div>
          
          <div style="background-color: #f0f0f0; padding: 20px; border-radius: 4px; margin: 25px 0;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
              <div style="font-weight: bold; color: #505050;">Invoice Number:</div>
              <div>${invoice.invoice_number}</div>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
              <div style="font-weight: bold; color: #505050;">Issue Date:</div>
              <div>${formatDate(invoice.issue_date)}</div>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
              <div style="font-weight: bold; color: #505050;">Due Date:</div>
              <div>${invoice.due_date ? formatDate(invoice.due_date) : 'As soon as possible'}</div>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
              <div style="font-weight: bold; color: #505050;">Amount Due:</div>
              <div style="font-weight: bold; color: #e74c3c;">${formatCurrency(Number(invoice.total), currency)}</div>
            </div>
          </div>
          
          ${customMessage ? `<div style="margin: 20px 0; padding: 15px; border-left: 4px solid #2962ff; background-color: #f5f5f5;"><p>${customMessage}</p></div>` : ''}
          
          <div style="margin: 25px 0;">
            <p>If you have already made this payment, please disregard this reminder and accept our thanks.</p>
            
            <p>If you have any questions regarding this invoice or need assistance with payment options, please don't hesitate to contact us.</p>
          </div>
          
          <div style="margin-top: 30px;">
            <p>Best regards,<br>${user.name || 'Your Service Provider'}</p>
          </div>
        </div>
        
        <div style="background-color: #f0f0f0; padding: 20px; text-align: center; color: #505050; font-size: 12px;">
          <p style="margin: 0;">${user.name || 'Your Service Provider'} | ${user.email || ''}</p>
        </div>
      </div>
    `

    // Send the reminder email
    const { sendEmail } = await import('@/lib/email')
    const emailResult = await sendEmail({
      to: invoice.client_email,
      subject: `Reminder: Invoice #${invoice.invoice_number} from ${user.name || 'Your Service Provider'}`,
      html: reminderContent,
    })

    if (!emailResult.success) {
      console.error("Email failed to send:", emailResult.error)
      return { 
        success: false, 
        message: "Failed to send reminder email", 
        error: emailResult.error 
      }
    }

    // Update invoice status to "sent" if it was in "draft" status
    if (invoice.status === 'draft') {
      await query("UPDATE invoices SET status = 'sent' WHERE id = ?", [id])
    }

    // Log the email in email_logs if the table exists
    try {
      await query(
        `INSERT INTO email_logs 
        (email_template_id, recipient, subject, body, status) 
        VALUES (?, ?, ?, ?, ?)`,
        [
          null, 
          invoice.client_email, 
          `Reminder: Invoice #${invoice.invoice_number}`, 
          reminderContent,
          "sent"
        ]
      )
    } catch (error) {
      // If email_logs table doesn't exist or other error, just log to console
      console.log("Could not log email to database:", error)
    }

    return { 
      success: true, 
      message: `Reminder email sent to ${invoice.client_name} (${invoice.client_email})` 
    }
  } catch (error) {
    console.error("Send invoice reminder error:", error)
    return { success: false, message: "Failed to send reminder email" }
  }
}

export async function deleteInvoice(id: number) {
  const user = await requireAuth()

  try {
    await query("DELETE FROM invoices WHERE id = ? AND created_by = ?", [id, user.id])

    return { success: true, message: "Invoice deleted successfully" }
  } catch (error) {
    console.error("Delete invoice error:", error)
    return { success: false, message: "Failed to delete invoice" }
  }
}

export async function getDashboardStats() {
  const user = await requireAuth()

  try {
    // Get total revenue (sum of paid invoices)
    const revenueResult = (await query(
      `
      SELECT SUM(total) as total_revenue
      FROM invoices
      WHERE created_by = ? AND status = 'paid'
    `,
      [user.id],
    )) as any[]

    // Get revenue from previous month
    const previousMonthRevenueResult = (await query(
      `
      SELECT SUM(total) as prev_month_revenue
      FROM invoices
      WHERE created_by = ? AND status = 'paid'
      AND updated_at BETWEEN DATE_FORMAT(DATE_SUB(NOW(), INTERVAL 2 MONTH), '%Y-%m-01')
      AND LAST_DAY(DATE_SUB(NOW(), INTERVAL 2 MONTH))
      `,
      [user.id],
    )) as any[]

    // Get revenue from current month
    const currentMonthRevenueResult = (await query(
      `
      SELECT SUM(total) as current_month_revenue
      FROM invoices
      WHERE created_by = ? AND status = 'paid'
      AND updated_at BETWEEN DATE_FORMAT(DATE_SUB(NOW(), INTERVAL 1 MONTH), '%Y-%m-01')
      AND LAST_DAY(DATE_SUB(NOW(), INTERVAL 1 MONTH))
      `,
      [user.id],
    )) as any[]

    // Calculate percentage change
    const prevRevenue = previousMonthRevenueResult[0].prev_month_revenue || 0;
    const currRevenue = currentMonthRevenueResult[0].current_month_revenue || 0;
    let revenueChangePercent = 0;
    
    if (prevRevenue > 0) {
      revenueChangePercent = Math.round(((currRevenue - prevRevenue) / prevRevenue) * 100);
    } else if (currRevenue > 0) {
      revenueChangePercent = 100; // If no previous revenue but current revenue exists, it's a 100% increase
    }

    // Get pending invoices count and total
    const pendingResult = (await query(
      `
      SELECT COUNT(*) as count, SUM(total) as total
      FROM invoices
      WHERE created_by = ? AND status = 'sent'
    `,
      [user.id],
    )) as any[]

    // Get paid invoices count in last 30 days
    const paidResult = (await query(
      `
      SELECT COUNT(*) as count
      FROM invoices
      WHERE created_by = ? AND status = 'paid' 
      AND updated_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
    `,
      [user.id],
    )) as any[]

    // Get overdue invoices count and total
    const overdueResult = (await query(
      `
      SELECT COUNT(*) as count, SUM(total) as total
      FROM invoices
      WHERE created_by = ? AND status = 'overdue'
    `,
      [user.id],
    )) as any[]

    // Get recent invoices
    const recentInvoices = (await query(
      `
      SELECT i.id, i.invoice_number, c.name as client, i.total as amount, i.status, i.due_date
      FROM invoices i
      JOIN clients c ON i.client_id = c.id
      WHERE i.created_by = ?
      ORDER BY i.created_at DESC
      LIMIT 5
    `,
      [user.id],
    )) as any[]

    return {
      success: true,
      stats: {
        totalRevenue: revenueResult[0].total_revenue || 0,
        revenueChangePercent: revenueChangePercent,
        pendingInvoices: {
          count: pendingResult[0].count || 0,
          total: pendingResult[0].total || 0,
        },
        paidInvoices: {
          count: paidResult[0].count || 0,
        },
        overdueInvoices: {
          count: overdueResult[0].count || 0,
          total: overdueResult[0].total || 0,
        },
        recentInvoices,
      },
    }
  } catch (error) {
    console.error("Get dashboard stats error:", error)
    return { success: false, message: "Failed to fetch dashboard stats" }
  }
}
