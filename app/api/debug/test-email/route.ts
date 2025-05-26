import { NextRequest, NextResponse } from "next/server";
import { sendEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    // Get request data
    const data = await request.json();
    const { to } = data;

    if (!to) {
      return NextResponse.json(
        { success: false, message: "Recipient email is required" },
        { status: 400 }
      );
    }

    // Send a test email
    const emailResult = await sendEmail({
      to,
      subject: "AutoFlow Test Email",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Test Email from AutoFlow</h2>
          <p>This is a test email sent from AutoFlow.</p>
          <p>If you're receiving this, your email configuration is working correctly!</p>
          <p>Current time: ${new Date().toISOString()}</p>
        </div>
      `,
    });

    if (!emailResult.success) {
      console.error("Test email failed:", emailResult.error);
      return NextResponse.json(
        { success: false, message: "Failed to send test email", error: emailResult.error },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Test email sent successfully",
    });
  } catch (error) {
    console.error("Test email error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error", error: String(error) },
      { status: 500 }
    );
  }
} 