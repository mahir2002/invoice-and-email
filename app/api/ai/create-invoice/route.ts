import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/server-auth";
import { query, transaction } from "@/lib/db";
import { verifyToken } from "@/lib/auth";
import { getUserById } from "@/lib/server-db";
import { trackUsage } from "@/lib/subscription-limits";

export async function POST(request: NextRequest) {
  try {
    // Get authentication from cookies
    const authCookie = request.cookies.get("auth_token");
    
    let user;
    
    if (authCookie && authCookie.value) {
      // Verify token
      const payload = await verifyToken(authCookie.value);
      if (payload && payload.id) {
        // Get user from ID
        user = await getUserById(Number(payload.id));
      }
    }
    
    // If auth failed, try the normal requireAuth function
    if (!user) {
      user = await requireAuth();
    }

    // If still no user, return unauthorized
    if (!user) {
      console.error("Authentication failed - no valid user found");
      return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
    }

    // Parse request body
    const body = await request.json();
    const { clientName, description, amount, taxRate = 0 } = body;

    console.log("Creating invoice with:", { clientName, description, amount });

    if (!clientName || !description || !amount) {
      return NextResponse.json(
        { success: false, message: "Missing required fields: clientName, description, amount" },
        { status: 400 }
      );
    }

    // Find client by name or create if doesn't exist
    let clientId;
    const existingClients = await query(
      "SELECT id FROM clients WHERE name LIKE ? AND created_by = ? LIMIT 1",
      [`%${clientName}%`, user.id]
    );

    if ((existingClients as any[]).length > 0) {
      clientId = (existingClients as any[])[0].id;
    } else {
      // Create new client if no match
      const newClientResult = await query(
        "INSERT INTO clients (name, email, created_by) VALUES (?, ?, ?)",
        [clientName, "", user.id]
      );
      clientId = (newClientResult as any).insertId;
      
      // Track client creation
      await trackUsage(user.id, 'client', 1);
    }

    // Generate invoice number (simple format: INV-YYYY-MM-XXXX)
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    
    // Get count of invoices to make sequential number
    const invoiceCount = await query(
      "SELECT COUNT(*) as count FROM invoices WHERE created_by = ?",
      [user.id]
    );
    
    const count = (invoiceCount as any[])[0]?.count || 0;
    const invoiceNumber = `INV-${year}-${month}-${String(count + 1).padStart(4, '0')}`;
    
    // Set due date (30 days from now)
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 30);
    
    // Convert amount to decimal
    const subtotal = parseFloat(amount);
    
    // Calculate tax if applicable
    const taxAmount = subtotal * (parseFloat(taxRate) / 100);
    const total = subtotal + taxAmount;

    // Create invoice with properly formatted dates
    const today = new Date().toISOString().split('T')[0];
    const dueDateStr = dueDate.toISOString().split('T')[0];
    
    console.log("Inserting invoice with dates:", { today, dueDateStr });
    
    // Use transaction to create invoice and item atomically
    const results = await transaction([
      {
        sql: `INSERT INTO invoices 
         (invoice_number, client_id, issue_date, due_date, subtotal, tax_rate, tax_amount, total, status, created_by) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        params: [
          invoiceNumber,
          clientId,
          today,
          dueDateStr,
          subtotal,
          taxRate,
          taxAmount,
          total,
          "draft",
          user.id
        ]
      },
      {
        sql: `INSERT INTO invoice_items 
         (invoice_id, description, quantity, rate, amount) 
         VALUES (LAST_INSERT_ID(), ?, ?, ?, ?)`,
        params: [
          description,
          1, // Default quantity
          subtotal,
          subtotal
        ]
      }
    ]);

    const invoiceId = (results[0] as any).insertId;

    // Track invoice creation
    await trackUsage(user.id, 'invoice', 1);

    console.log("Invoice created successfully:", { invoiceId, invoiceNumber });

    return NextResponse.json({
      success: true,
      message: "Invoice created successfully",
      invoiceId,
      invoiceNumber,
      total
    });
  } catch (error) {
    console.error("Create invoice error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create invoice", error: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
} 