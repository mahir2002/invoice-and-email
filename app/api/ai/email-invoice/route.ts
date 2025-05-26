import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/server-auth";
import { verifyToken } from "@/lib/auth";
import { getUserById } from "@/lib/server-db";
import { getInvoice } from "@/app/actions/invoices";
import { sendEmail } from "@/lib/email";
import { formatDate, formatCurrency } from "@/lib/utils";

/**
 * API endpoint to email an invoice to a client
 */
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
    const { invoiceId, templateId, message } = body;

    // Get currency from request headers or default to GBP
    const currency = request.headers.get('x-currency') || body.currency || 'GBP';

    console.log("Emailing invoice:", { invoiceId, templateId, currency });

    if (!invoiceId) {
      return NextResponse.json(
        { success: false, message: "Missing required field: invoiceId" },
        { status: 400 }
      );
    }

    // Get invoice details
    const invoiceResult = await getInvoice(Number(invoiceId));
    
    if (!invoiceResult.success || !invoiceResult.invoice) {
      return NextResponse.json(
        { success: false, message: "Invoice not found or unauthorized" },
        { status: 404 }
      );
    }
    
    const invoice = invoiceResult.invoice;
    
    // Make sure invoice has client email
    if (!invoice.client_email) {
      return NextResponse.json(
        { success: false, message: "Invoice client has no email address" },
        { status: 400 }
      );
    }
    
    // Create email content
    const defaultEmailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #eee; border-radius: 5px; overflow: hidden;">
        <div style="background-color: #f0f0f0; padding: 20px; display: flex; justify-content: space-between; align-items: center;">
          <div style="font-size: 22px; font-weight: bold; color: #2962ff;">${user.name || 'Your Service Provider'}</div>
          <div style="text-align: right;">
            <div style="font-size: 24px; font-weight: bold; color: #2962ff;">INVOICE</div>
            <div style="color: #505050;">#${invoice.invoice_number}</div>
          </div>
        </div>
        
        <div style="padding: 30px;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 30px;">
            <div>
              <div style="font-weight: bold; text-transform: uppercase; color: #505050; margin-bottom: 10px;">BILL TO</div>
              <div style="font-size: 16px;">${invoice.client_name}</div>
              ${invoice.client_email ? `<div style="color: #505050;">${invoice.client_email}</div>` : ''}
            </div>
            <div style="background-color: #f0f0f0; padding: 15px; border-radius: 4px; min-width: 200px;">
              <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                <div style="font-weight: bold; color: #505050;">Invoice Date:</div>
                <div>${formatDate(invoice.issue_date)}</div>
              </div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                <div style="font-weight: bold; color: #505050;">Due Date:</div>
                <div>${formatDate(invoice.due_date)}</div>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <div style="font-weight: bold; color: #505050;">Status:</div>
                <div>${invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}</div>
              </div>
            </div>
          </div>
          
          <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
            <thead>
              <tr style="background-color: #2962ff; color: white;">
                <th style="padding: 12px; text-align: left;">Description</th>
                <th style="padding: 12px; text-align: center;">QTY</th>
                <th style="padding: 12px; text-align: right;">Rate</th>
                <th style="padding: 12px; text-align: right;">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${invoice.items ? invoice.items.map((item: any, index: number) => `
                <tr style="background-color: ${index % 2 === 0 ? '#fff' : '#f9fafb'}; border-bottom: 1px solid #eee;">
                  <td style="padding: 12px;">${item.description}</td>
                  <td style="padding: 12px; text-align: center;">${item.quantity}</td>
                  <td style="padding: 12px; text-align: right;">${formatCurrency(Number(item.rate), currency)}</td>
                  <td style="padding: 12px; text-align: right;">${formatCurrency(Number(item.amount), currency)}</td>
                </tr>
              `).join('') : ''}
            </tbody>
          </table>
          
          <div style="display: flex; justify-content: flex-end;">
            <div style="background-color: #f0f0f0; padding: 15px; border-radius: 4px; min-width: 250px;">
              <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                <div>Subtotal:</div>
                <div>${formatCurrency(Number(invoice.subtotal), currency)}</div>
              </div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                <div>Tax (${invoice.tax_rate}%):</div>
                <div>${formatCurrency(Number(invoice.tax_amount), currency)}</div>
              </div>
              <div style="height: 1px; background-color: #ddd; margin: 10px 0;"></div>
              <div style="display: flex; justify-content: space-between; font-weight: bold; color: #2962ff;">
                <div>TOTAL:</div>
                <div>${formatCurrency(Number(invoice.total), currency)}</div>
              </div>
            </div>
          </div>
          
          ${message ? `<div style="margin: 20px 0; padding: 15px; border-left: 4px solid #2962ff; background-color: #f5f5f5;"><p>${message}</p></div>` : ''}
          
          <div style="margin: 30px 0;">
            <div style="font-weight: bold; margin-bottom: 10px;">Payment Information</div>
            <p>Please make payment within 30 days of the invoice date.</p>
          </div>
          
          <div style="margin: 20px 0;">
            <div style="font-weight: bold; margin-bottom: 10px;">Terms & Conditions</div>
            <p style="color: #505050; margin: 0;">Thank you for your business. We appreciate your prompt payment.</p>
          </div>
        </div>
        
        <div style="background-color: #f0f0f0; padding: 20px; text-align: center; color: #505050; font-size: 12px;">
          <p style="margin: 0;">${user.name || 'Your Service Provider'} | ${user.email || ''}</p>
        </div>
      </div>
    `;
    
    // Send email
    const emailResult = await sendEmail({
      to: invoice.client_email,
      subject: `Invoice #${invoice.invoice_number} from ${user.name || 'Your Service Provider'}`,
      html: defaultEmailContent,
    });

    if (!emailResult.success) {
      console.error("Email failed to send:", emailResult.error);
      return NextResponse.json(
        { success: false, message: "Failed to send email", error: emailResult.error },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Invoice email sent successfully",
      recipient: invoice.client_email
    });
  } catch (error) {
    console.error("Email invoice error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to email invoice", error: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
} 