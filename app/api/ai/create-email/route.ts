import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from "@/lib/server-auth";
import { createEmailTemplate } from '@/app/actions/email-templates';
import { OpenAI } from 'openai';

const getOpenAIClient = () => {
  const apiKey = process.env.OPENAI_API_KEY;
  
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not defined in environment variables');
  }
  
  return new OpenAI({
    apiKey,
  });
};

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
    const { emailType, recipient, subject, customMessage } = body;

    if (!emailType) {
      return NextResponse.json(
        { success: false, message: 'Email type is required' },
        { status: 400 }
      );
    }

    // Initialize OpenAI
    const openai = getOpenAIClient();

    // Create a prompt for generating the email content
    const emailPrompt = `Create a professional ${emailType} email. 
    ${subject ? `Subject: ${subject}` : ''}
    ${recipient ? `Recipient: ${recipient}` : ''}
    ${customMessage ? `Additional context: ${customMessage}` : ''}
    
    Please generate:
    1. A professional subject line (if not provided)
    2. The email body content
    3. Make it appropriate for business communication
    
    Format the response as:
    Subject: [subject line]
    
    [email body content]`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are a professional business email assistant. Create clear, professional, and appropriately formatted emails for business communication."
        },
        {
          role: "user",
          content: emailPrompt
        }
      ],
      temperature: 0.7,
      max_tokens: 800
    });

    const aiResponse = completion.choices[0]?.message?.content;
    
    if (!aiResponse) {
      return NextResponse.json(
        { success: false, message: 'Failed to generate email content' },
        { status: 500 }
      );
    }

    // Parse the AI response to extract subject and body
    const lines = aiResponse.split('\n');
    let emailSubject = subject || '';
    let emailBody = '';
    let foundBody = false;

    for (const line of lines) {
      if (line.toLowerCase().startsWith('subject:')) {
        emailSubject = line.replace(/^subject:\s*/i, '').trim();
      } else if (line.trim() === '' && emailSubject) {
        foundBody = true;
      } else if (foundBody || (!line.toLowerCase().startsWith('subject:') && emailSubject)) {
        emailBody += line + '\n';
      }
    }

    // Clean up the email body
    emailBody = emailBody.trim();

    // If this looks like a template request, save it as a template
    const isTemplateRequest = emailType.toLowerCase().includes('template') || 
                             emailType.toLowerCase().includes('reminder') ||
                             emailType.toLowerCase().includes('welcome') ||
                             emailType.toLowerCase().includes('follow');

    if (isTemplateRequest) {
      try {
        const templateResult = await createEmailTemplate({
          name: `${emailType} Template`,
          subject: emailSubject,
          body: emailBody,
          type: emailType,
          status: 'active'
        });

        if (templateResult.success) {
          return NextResponse.json({
            success: true,
            message: 'Email template created successfully',
            template: {
              id: templateResult.templateId,
              subject: emailSubject,
              body: emailBody,
              type: emailType
            },
            content: `I've created a ${emailType} email template for you:\n\nSubject: ${emailSubject}\n\n${emailBody}\n\nThe template has been saved and can be reused for future emails.`
          });
        }
      } catch (error) {
        console.error('Failed to save template:', error);
        // Continue to return the content even if template saving fails
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Email created successfully',
      email: {
        subject: emailSubject,
        body: emailBody,
        recipient: recipient || '',
        type: emailType
      },
      content: `I've created a ${emailType} email for you:\n\nSubject: ${emailSubject}\n\n${emailBody}${recipient ? `\n\nReady to send to: ${recipient}` : ''}`
    });

  } catch (error) {
    console.error('Email creation error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to create email' },
      { status: 500 }
    );
  }
} 