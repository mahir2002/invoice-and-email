import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from "@/lib/server-auth";
import { getEmailTemplate, sendTestEmail } from '@/app/actions/email-templates';
import { sendEmail } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    // Authenticate user
    const user = await requireAuth();
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Authentication required' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { recipient, templateId, subject, customMessage } = body;

    if (!recipient) {
      return NextResponse.json(
        { success: false, message: 'Recipient email is required' },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(recipient)) {
      return NextResponse.json(
        { success: false, message: 'Invalid email format' },
        { status: 400 }
      );
    }

    let emailSubject = subject || 'Message from AutoFlow';
    let emailBody = customMessage || '';

    // If a template ID is provided, use the template
    if (templateId) {
      try {
        const templateResult = await getEmailTemplate(parseInt(templateId));
        
        if (templateResult.success && templateResult.template) {
          const template = templateResult.template;
          emailSubject = template.subject;
          emailBody = template.body;
          
          // If there's a custom message, append it to the template
          if (customMessage) {
            emailBody += `\n\n---\n\nAdditional message:\n${customMessage}`;
          }
          
          // Use the existing sendTestEmail function with the template
          const result = await sendTestEmail(parseInt(templateId), recipient);
          
          return NextResponse.json({
            success: result.success,
            message: result.success ? 
              `Email sent successfully to ${recipient} using template #${templateId}` : 
              result.message,
            details: {
              recipient,
              subject: emailSubject,
              templateId: parseInt(templateId),
              customMessage: customMessage || null
            }
          });
        } else {
          return NextResponse.json(
            { success: false, message: `Template #${templateId} not found` },
            { status: 404 }
          );
        }
      } catch (error) {
        console.error('Template retrieval error:', error);
        return NextResponse.json(
          { success: false, message: 'Failed to retrieve email template' },
          { status: 500 }
        );
      }
    }

    // If no template, send custom email directly
    if (!emailBody) {
      return NextResponse.json(
        { success: false, message: 'Email content or template is required' },
        { status: 400 }
      );
    }

    try {
      // Send the email directly
      const emailResult = await sendEmail({
        to: recipient,
        subject: emailSubject,
        html: `<div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
          ${emailBody.replace(/\n/g, '<br>')}
        </div>`,
      });

      if (emailResult.success) {
        return NextResponse.json({
          success: true,
          message: `Email sent successfully to ${recipient}`,
          details: {
            recipient,
            subject: emailSubject,
            customMessage: emailBody
          }
        });
      } else {
        return NextResponse.json({
          success: false,
          message: emailResult.error || 'Failed to send email',
          details: {
            recipient,
            subject: emailSubject
          }
        });
      }
    } catch (error) {
      console.error('Email sending error:', error);
      return NextResponse.json(
        { success: false, message: 'Failed to send email' },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Email sending API error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
} 