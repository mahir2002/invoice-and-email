"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Send, Loader2, FileText, Mail } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function NaturalLanguageInvoice() {
  const [input, setInput] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [result, setResult] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isProcessing) return

    setIsProcessing(true)
    setResult(null)

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [
            {
              role: 'user',
              content: input
            }
          ]
        }),
      })

      const data = await response.json()
      
      if (data.success && data.response) {
        setResult(data.response.content)
      } else {
        setResult("Sorry, I couldn't process your request. Please try again.")
      }
    } catch (error) {
      console.error('Error processing request:', error)
      setResult("An error occurred while processing your request. Please try again.")
    } finally {
      setIsProcessing(false)
    }
  }

  const invoicePrompts = [
    "Create an invoice for client: Naha regarding a boiler repair of £300",
    "Generate an invoice for John Smith for consulting services worth $1,500",
    "Make an invoice for Sarah's plumbing work costing £450",
    "Invoice for website development for ABC Company - £2,000"
  ]

  const emailPrompts = [
    "Create an email template for invoice payment reminders",
    "Generate a welcome email for new clients",
    "Make an email template for overdue payments",
    "Create a follow-up email after completing services",
    "Send invoice INV-123 to client@example.com with a friendly reminder message",
    "Email the latest invoice to John Smith with custom message: 'Thank you for your business'"
  ]

  const businessPrompts = [
    "Create a professional email to follow up on a proposal",
    "Generate an email template for appointment confirmations",
    "Write an email to reschedule a meeting",
    "Create a thank you email after project completion",
    "Draft an email for client onboarding process"
  ]

  const handleExampleClick = (prompt: string) => {
    setInput(prompt)
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>AI Business Assistant</CardTitle>
          <CardDescription>
            Create invoices, email templates, send emails, and manage business tasks using natural language
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Tell me what you'd like to do... 

Examples:
• 'Create an invoice for client: John Smith for web design services worth £1,200'
• 'Generate an email template for payment reminders'
• 'Send invoice INV-123 to client@example.com'
• 'Create a follow-up email for new clients'"
                className="min-h-[140px] resize-none"
                disabled={isProcessing}
              />
            </div>
            
            <div className="flex justify-end">
              <Button type="submit" disabled={!input.trim() || isProcessing}>
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Process Request
                  </>
                )}
              </Button>
            </div>
          </form>

          {result && (
            <div className="p-4 bg-muted/50 rounded-lg border">
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <pre className="whitespace-pre-wrap font-sans text-sm">{result}</pre>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Example Prompts</CardTitle>
          <CardDescription>
            Click on any example to try it out
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="invoices" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="invoices" className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Invoices
              </TabsTrigger>
              <TabsTrigger value="emails" className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Email Templates
              </TabsTrigger>
              <TabsTrigger value="business" className="flex items-center gap-2">
                <Send className="h-4 w-4" />
                Business Emails
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="invoices" className="space-y-2">
              {invoicePrompts.map((prompt, index) => (
                <button
                  key={index}
                  onClick={() => handleExampleClick(prompt)}
                  className="w-full text-left p-3 rounded-lg border hover:bg-accent transition-colors text-sm"
                  disabled={isProcessing}
                >
                  {prompt}
                </button>
              ))}
            </TabsContent>
            
            <TabsContent value="emails" className="space-y-2">
              {emailPrompts.map((prompt, index) => (
                <button
                  key={index}
                  onClick={() => handleExampleClick(prompt)}
                  className="w-full text-left p-3 rounded-lg border hover:bg-accent transition-colors text-sm"
                  disabled={isProcessing}
                >
                  {prompt}
                </button>
              ))}
            </TabsContent>
            
            <TabsContent value="business" className="space-y-2">
              {businessPrompts.map((prompt, index) => (
                <button
                  key={index}
                  onClick={() => handleExampleClick(prompt)}
                  className="w-full text-left p-3 rounded-lg border hover:bg-accent transition-colors text-sm"
                  disabled={isProcessing}
                >
                  {prompt}
                </button>
              ))}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
} 