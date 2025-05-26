import { Resend } from 'resend';

// Force Node.js runtime
export const runtime = 'nodejs';

// Replace hardcoded config with environment variables
const CONFIG = {
  RESEND_API_KEY: process.env.RESEND_API_KEY || '',
  EMAIL_FROM: process.env.EMAIL_FROM || ''
};

// Helper function to initialize Resend client
function initializeResend() {
  if (!CONFIG.RESEND_API_KEY) {
    throw new Error('RESEND_API_KEY is not set in environment variables.');
  }
  if (!CONFIG.EMAIL_FROM) {
    throw new Error('EMAIL_FROM is not set in environment variables.');
  }
  try {
    console.log('Initializing Resend with config:', {
      RESEND_API_KEY_LENGTH: CONFIG.RESEND_API_KEY.length,
      EMAIL_FROM: CONFIG.EMAIL_FROM,
      API_KEY_PREVIEW: `${CONFIG.RESEND_API_KEY.substring(0, 5)}...${CONFIG.RESEND_API_KEY.substring(CONFIG.RESEND_API_KEY.length - 5)}`
    });

    const client = new Resend(CONFIG.RESEND_API_KEY);
    
    // Test the client immediately
    console.log('Testing Resend client...');
    return client;
  } catch (error) {
    console.error('Failed to initialize Resend client:', error);
    throw error;
  }
}

/**
 * Send an email with Resend
 */
export async function sendEmail({
  to,
  subject,
  html,
  from = CONFIG.EMAIL_FROM,
}: {
  to: string;
  subject: string;
  html: string;
  from?: string;
}) {
  try {
    const resend = initializeResend();
    
    console.log('Attempting to send email:', { 
      to, 
      subject, 
      from,
      htmlLength: html?.length || 0
    });

    if (!to || !subject || !html) {
      throw new Error('Email sending error: Missing required parameters');
    }

    // Add domain verification check
    const domain = from.split('@')[1]?.split('>')[0]?.trim();
    console.log('Sending from domain:', domain);

    // Log the full email payload for debugging
    console.log('Email payload:', {
      from,
      to,
      subject,
      htmlPreview: html.substring(0, 100) + '...',
      apiKey: `${CONFIG.RESEND_API_KEY.substring(0, 5)}...${CONFIG.RESEND_API_KEY.substring(CONFIG.RESEND_API_KEY.length - 5)}`
    });

    const { data, error } = await resend.emails.send({
      from,
      to,
      subject,
      html,
      tags: [{ name: 'category', value: 'verification' }]
    });

    console.log('Resend API response:', { data, error });

    if (error) {
      console.error('Detailed error:', JSON.stringify(error, null, 2));
      throw new Error(`Email sending error from Resend API: ${JSON.stringify(error)}`);
    }

    console.log('Email sent successfully:', data);
    return { success: true, data };
  } catch (error) {
    console.error('Email sending error details:', {
      error,
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      errorObject: JSON.stringify(error, null, 2)
    });
    return { success: false, error };
  }
}

/**
 * Send a test email to verify template
 */
export async function sendTestTemplateEmail({
  to,
  subject,
  body,
}: {
  to: string;
  subject: string;
  body: string;
}) {
  console.log('Sending test template email to:', to);
  return sendEmail({
    to,
    subject,
    html: body,
  });
}

export async function sendVerificationEmail(email: string, code: string) {
  try {
    const resend = initializeResend();
    console.log('Sending verification email to:', email);
    console.log('Using verification code:', code);
    
    const { data, error } = await resend.emails.send({
      from: CONFIG.EMAIL_FROM,
      to: email,
      subject: 'Verify your email address',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #1a56db;">Welcome to AutoFlow!</h2>
          <p>Please verify your email address by entering the following code:</p>
          <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
            <span style="font-size: 24px; font-weight: bold; letter-spacing: 4px; color: #1a56db;">${code}</span>
          </div>
          <p>This code will expire in 15 minutes.</p>
          <p style="color: #6b7280; font-size: 14px;">If you didn't request this verification, please ignore this email.</p>
        </div>
      `,
      tags: [{ name: 'category', value: 'verification' }]
    });

    if (error) {
      console.error('Verification email sending error:', error);
      console.error('Detailed error:', JSON.stringify(error, null, 2));
      return false;
    }

    console.log('Verification email sent successfully:', data);
    return true;
  } catch (error) {
    console.error('Verification email sending exception:', error);
    console.error('Detailed error:', JSON.stringify(error, null, 2));
    return false;
  }
} 