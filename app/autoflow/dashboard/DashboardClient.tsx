"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { UpgradePrompt, UsageLimitWarning } from "@/components/upgrade-prompt"
import { useDashboardData } from "@/hooks/use-dashboard-data"
import { FormatCurrency } from "@/components/format-currency"
import { User } from "@/lib/auth"
import { getSubscriptionLimits } from "@/lib/subscription-limits"
import { 
  FileText, 
  Users, 
  Calendar, 
  Plus, 
  TrendingUp, 
  DollarSign,
  Clock,
  Target,
  Brain,
  Zap,
  ArrowRight,
  Loader2,
  AlertCircle,
  Lock,
  Mail,
  Bot,
  ArrowUpRight
} from "lucide-react"

interface QuickAction {
  title: string
  description: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  color: string
  requiresFeature?: string
}

export default function DashboardClient() {
  const [user, setUser] = useState<User | null>(null)
  const [subscriptionLimits, setSubscriptionLimits] = useState<any>(null)
  const [usageStats, setUsageStats] = useState<any>(null)
  const [upgradeSuggestions, setUpgradeSuggestions] = useState<string[]>([])
  const [featureAccess, setFeatureAccess] = useState<Record<string, any>>({})
  const [loadingUsage, setLoadingUsage] = useState(false)
  const { 
    stats, 
    monthlyGoals, 
    aiInsights, 
    isLoading, 
    error, 
    refetch 
  } = useDashboardData()

  useEffect(() => {
    // Get user from localStorage
    const userData = localStorage.getItem("user")
    if (userData) {
      const parsedUser = JSON.parse(userData)
      setUser(parsedUser)
      setSubscriptionLimits(getSubscriptionLimits(parsedUser))
    }
  }, [])

  // Load usage stats when subscription limits are available
  useEffect(() => {
    const loadUsageData = async () => {
      if (subscriptionLimits) {
        setLoadingUsage(true)
        try {
          const [usage, suggestions, invoiceAccess, clientAccess] = await Promise.all([
            subscriptionLimits.getUsageStats(),
            subscriptionLimits.getUpgradeSuggestions(),
            subscriptionLimits.canCreateInvoice(),
            subscriptionLimits.canAddClient()
          ])
          
          setUsageStats(usage)
          setUpgradeSuggestions(suggestions)
          setFeatureAccess({
            invoice: invoiceAccess,
            client: clientAccess,
            ai: subscriptionLimits.canUseAI(),
            email: subscriptionLimits.canUseEmailAutomation()
          })
        } catch (error) {
          console.error("Error loading usage data:", error)
        } finally {
          setLoadingUsage(false)
        }
      }
    }

    loadUsageData()
  }, [subscriptionLimits])

  const quickActions: QuickAction[] = [
    {
      title: "Create Invoice",
      description: "Generate a new invoice for your clients",
      href: "/autoflow/invoices/new",
      icon: FileText,
      color: "bg-blue-50 text-blue-600 hover:bg-blue-100",
      requiresFeature: "invoice"
    },
    {
      title: "Add Client",
      description: "Register a new client in your system",
      href: "/autoflow/clients/new",
      icon: Users,
      color: "bg-green-50 text-green-600 hover:bg-green-100",
      requiresFeature: "client"
    },
    {
      title: "Schedule Meeting",
      description: "Book an appointment with a client",
      href: "/autoflow/bookings/new",
      icon: Calendar,
      color: "bg-purple-50 text-purple-600 hover:bg-purple-100"
    },
    {
      title: "AI Assistant",
      description: "Create invoices with natural language",
      href: "/autoflow/ai",
      icon: Brain,
      color: "bg-orange-50 text-orange-600 hover:bg-orange-100",
      requiresFeature: "ai"
    },
    {
      title: "Email Automation",
      description: "Set up automated email campaigns",
      href: "/autoflow/automation",
      icon: Mail,
      color: "bg-teal-50 text-teal-600 hover:bg-teal-100",
      requiresFeature: "email"
    }
  ]

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'success': return <TrendingUp className="h-4 w-4 text-green-600" />
      case 'warning': return <Clock className="h-4 w-4 text-orange-600" />
      case 'info': return <Target className="h-4 w-4 text-blue-600" />
      default: return <Target className="h-4 w-4" />
    }
  }

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'success': return 'border-green-200 bg-green-50'
      case 'warning': return 'border-orange-200 bg-orange-50'
      case 'info': return 'border-blue-200 bg-blue-50'
      default: return 'border-gray-200 bg-gray-50'
    }
  }

  const renderQuickAction = (action: QuickAction, index: number) => {
    const access = action.requiresFeature ? featureAccess[action.requiresFeature] : { canAccess: true }
    
    if (!access?.canAccess) {
      return (
        <div key={index} className="relative">
          <div className="p-4 rounded-lg border border-border bg-muted/50 opacity-70">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <action.icon className="h-4 w-4 text-muted-foreground" />
                  <h3 className="font-semibold text-muted-foreground">{action.title}</h3>
                  <Lock className="h-3 w-3 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground pr-2">{action.description}</p>
                <p className="text-xs text-orange-600 dark:text-orange-400 font-medium mt-1">{access?.reason}</p>
              </div>
            </div>
          </div>
        </div>
      )
    }

    return (
      <Link key={index} href={action.href} className="group">
        <div className="p-4 rounded-lg border border-border bg-card hover:bg-accent hover:border-accent-foreground/20 transition-all duration-200 shadow-sm hover:shadow-md">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <action.icon className="h-5 w-5 text-foreground/80" />
                <h3 className="font-semibold text-foreground">{action.title}</h3>
              </div>
              <p className="text-sm text-muted-foreground pr-2 leading-relaxed">{action.description}</p>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors mt-0.5 flex-shrink-0" />
          </div>
        </div>
      </Link>
    )
  }

  if (isLoading || !user || !subscriptionLimits || loadingUsage || !usageStats) {
    return (
      <div className="flex flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-muted-foreground">Loading dashboard data...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error && !stats) {
    return (
      <div className="flex flex-col gap-4 p-4 md:gap-8 md:p-8">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>Failed to load dashboard data: {error}</span>
            <Button variant="outline" size="sm" onClick={refetch}>
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.name}!</h1>
          <p className="text-gray-600">Here's what's happening with your business today.</p>
        </div>

        <div className="flex flex-col gap-4 p-4 md:gap-8 md:p-8">
          {/* New Service Promotion Banner */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="bg-white/20 p-3 rounded-lg">
                  <Bot className="h-8 w-8" />
                </div>
                <div>
                  <h2 className="text-xl font-bold mb-1">New: Custom AI Chatbots for Your Website</h2>
                  <p className="text-blue-100">Transform visitors into customers with personalized AI assistants trained for your business</p>
                </div>
              </div>
              <Button variant="secondary" asChild className="bg-white text-blue-600 hover:bg-gray-100">
                <a href="/custom-chatbot">
                  Learn More
                  <ArrowUpRight className="ml-2 h-4 w-4" />
                </a>
              </Button>
            </div>
          </div>

          {/* Welcome Message */}
          <Alert className="border-indigo-200 bg-indigo-50 text-indigo-900">
            <Zap className="h-4 w-4" />
            <AlertDescription>
              <strong>Welcome to AutoFlow!</strong> Your complete invoice and email automation platform. 
              <span className="ml-2 text-sm">
                Currently on <Badge variant="outline" className="ml-1">
                  {user.subscription.charAt(0).toUpperCase() + user.subscription.slice(1)} Plan
                </Badge>
              </span>
            </AlertDescription>
          </Alert>

          {/* Usage Warnings */}
          <div className="space-y-2">
            <UsageLimitWarning 
              feature="Invoices"
              current={usageStats.invoices.current}
              limit={usageStats.invoices.limit}
              percentage={usageStats.invoices.percentage}
            />
            <UsageLimitWarning 
              feature="Clients"
              current={usageStats.clients.current}
              limit={usageStats.clients.limit}
              percentage={usageStats.clients.percentage}
            />
          </div>

          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-foreground md:text-2xl">Dashboard</h1>
              <p className="text-sm text-muted-foreground font-medium">
                Welcome back! Here's what's happening with your business today.
              </p>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card className="border-border shadow-sm">
              <CardContent className="p-6">
                <div className="space-y-2">
                  <p className="text-2xl font-bold text-foreground">
                    <FormatCurrency amount={stats?.totalRevenue || 0} />
                  </p>
                  <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border shadow-sm">
              <CardContent className="p-6">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <p className="text-2xl font-bold text-foreground">{usageStats.clients.current}</p>
                    {usageStats.clients.limit !== -1 && (
                      <span className="text-sm font-medium text-muted-foreground">/ {usageStats.clients.limit}</span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-muted-foreground">Active Clients</p>
                  {usageStats.clients.limit !== -1 && (
                    <Progress value={usageStats.clients.percentage} className="h-2" />
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="border-border shadow-sm">
              <CardContent className="p-6">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <p className="text-2xl font-bold text-foreground">{usageStats.invoices.current}</p>
                    {usageStats.invoices.limit !== -1 && (
                      <span className="text-sm font-medium text-muted-foreground">/ {usageStats.invoices.limit}</span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-muted-foreground">Invoices Created</p>
                  {usageStats.invoices.limit !== -1 && (
                    <Progress value={usageStats.invoices.percentage} className="h-2" />
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="border-border shadow-sm">
              <CardContent className="p-6">
                <div className="space-y-2">
                  <p className="text-2xl font-bold text-foreground">{stats?.pendingInvoices?.count || 0}</p>
                  <p className="text-sm font-medium text-muted-foreground">Pending Invoices</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            {/* Quick Actions */}
            <Card className="border-border shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg font-bold text-foreground">Quick Actions</CardTitle>
                <CardDescription className="text-sm font-medium text-muted-foreground">Common tasks to help you get things done faster</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                {quickActions.map((action, index) => renderQuickAction(action, index))}
              </CardContent>
            </Card>

            {/* Upgrade Suggestions */}
            {upgradeSuggestions.length > 0 && user.subscription !== 'enterprise' && (
              <Card className="border-blue-300 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/50 dark:to-purple-950/50 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5 text-blue-700 dark:text-blue-400" />
                    <span className="text-foreground font-bold">Unlock More Features</span>
                  </CardTitle>
                  <CardDescription className="text-foreground/80 font-medium">
                    Get more done with advanced features and higher limits
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 mb-4">
                    {upgradeSuggestions.slice(0, 2).map((suggestion: string, index: number) => (
                      <p key={index} className="text-sm font-medium text-blue-900 dark:text-blue-200">• {suggestion}</p>
                    ))}
                  </div>
                  <Link href="/pricing">
                    <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 font-semibold shadow-lg text-white">
                      View Plans
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}

            {/* Feature Status */}
            <Card className="border-border shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg font-bold text-foreground">Your {user.subscription.charAt(0).toUpperCase() + user.subscription.slice(1)} Plan</CardTitle>
                <CardDescription className="text-sm font-medium text-muted-foreground">
                  Features included in your current subscription
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Available Features */}
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center">
                    <span className="h-2 w-2 bg-green-500 rounded-full mr-2"></span>
                    Available Features
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* Basic features always available */}
                    <div className="flex items-center space-x-3 p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
                      <div className="h-3 w-3 bg-green-500 rounded-full"></div>
                      <span className="text-sm font-medium text-green-700 dark:text-green-300">Invoice Management</span>
                    </div>
                    <div className="flex items-center space-x-3 p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
                      <div className="h-3 w-3 bg-green-500 rounded-full"></div>
                      <span className="text-sm font-medium text-green-700 dark:text-green-300">Client Management</span>
                    </div>
                    <div className="flex items-center space-x-3 p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
                      <div className="h-3 w-3 bg-green-500 rounded-full"></div>
                      <span className="text-sm font-medium text-green-700 dark:text-green-300">Booking System</span>
                    </div>
                    <div className="flex items-center space-x-3 p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
                      <div className="h-3 w-3 bg-green-500 rounded-full"></div>
                      <span className="text-sm font-medium text-green-700 dark:text-green-300">Email Templates</span>
                    </div>
                    
                    {/* Conditional features based on subscription */}
                    {usageStats.features.emailAutomation && (
                      <div className="flex items-center space-x-3 p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
                        <div className="h-3 w-3 bg-green-500 rounded-full"></div>
                        <span className="text-sm font-medium text-green-700 dark:text-green-300">Email Automation</span>
                      </div>
                    )}
                    {usageStats.features.analytics && (
                      <div className="flex items-center space-x-3 p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
                        <div className="h-3 w-3 bg-green-500 rounded-full"></div>
                        <span className="text-sm font-medium text-green-700 dark:text-green-300">Analytics & Reporting</span>
                      </div>
                    )}
                    {usageStats.features.aiAssistant && (
                      <div className="flex items-center space-x-3 p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
                        <div className="h-3 w-3 bg-green-500 rounded-full"></div>
                        <span className="text-sm font-medium text-green-700 dark:text-green-300">AI Assistant</span>
                      </div>
                    )}
                    {usageStats.features.apiAccess && (
                      <div className="flex items-center space-x-3 p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
                        <div className="h-3 w-3 bg-green-500 rounded-full"></div>
                        <span className="text-sm font-medium text-green-700 dark:text-green-300">API Access</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Usage Limits */}
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-3">Usage Limits</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-3 bg-muted/50 rounded-lg border border-border">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium text-foreground">Invoices</span>
                        <span className="text-sm text-muted-foreground">
                          {usageStats.invoices.current} / {usageStats.invoices.limit === -1 ? 'Unlimited' : usageStats.invoices.limit}
                        </span>
                      </div>
                      {usageStats.invoices.limit !== -1 && (
                        <Progress value={usageStats.invoices.percentage} className="h-2" />
                      )}
                    </div>
                    <div className="p-3 bg-muted/50 rounded-lg border border-border">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium text-foreground">Clients</span>
                        <span className="text-sm text-muted-foreground">
                          {usageStats.clients.current} / {usageStats.clients.limit === -1 ? 'Unlimited' : usageStats.clients.limit}
                        </span>
                      </div>
                      {usageStats.clients.limit !== -1 && (
                        <Progress value={usageStats.clients.percentage} className="h-2" />
                      )}
                    </div>
                  </div>
                </div>

                {/* Locked Features - Only show if there are any locked features */}
                {(!usageStats.features.emailAutomation || !usageStats.features.aiAssistant || !usageStats.features.analytics || !usageStats.features.apiAccess) && (
                  <div>
                    <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center">
                      <Lock className="h-3 w-3 text-muted-foreground mr-2" />
                      Unlock with Higher Plans
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {!usageStats.features.emailAutomation && (
                        <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border border-dashed border-border">
                          <div className="flex items-center space-x-3">
                            <Lock className="h-3 w-3 text-muted-foreground" />
                            <span className="text-sm font-medium text-muted-foreground">Email Automation</span>
                          </div>
                          <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-2 py-1 rounded-full font-medium">Basic+</span>
                        </div>
                      )}
                      {!usageStats.features.analytics && (
                        <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border border-dashed border-border">
                          <div className="flex items-center space-x-3">
                            <Lock className="h-3 w-3 text-muted-foreground" />
                            <span className="text-sm font-medium text-muted-foreground">Analytics & Reporting</span>
                          </div>
                          <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-2 py-1 rounded-full font-medium">Basic+</span>
                        </div>
                      )}
                      {!usageStats.features.aiAssistant && (
                        <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border border-dashed border-border">
                          <div className="flex items-center space-x-3">
                            <Lock className="h-3 w-3 text-muted-foreground" />
                            <span className="text-sm font-medium text-muted-foreground">AI Assistant</span>
                          </div>
                          <span className="text-xs bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 px-2 py-1 rounded-full font-medium">Pro+</span>
                        </div>
                      )}
                      {!usageStats.features.apiAccess && (
                        <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border border-dashed border-border">
                          <div className="flex items-center space-x-3">
                            <Lock className="h-3 w-3 text-muted-foreground" />
                            <span className="text-sm font-medium text-muted-foreground">API Access</span>
                          </div>
                          <span className="text-xs bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 px-2 py-1 rounded-full font-medium">Pro+</span>
                        </div>
                      )}
                    </div>
                    <div className="mt-4 text-center">
                      <Link href="/pricing">
                        <Button variant="outline" size="sm" className="text-sm">
                          View All Plans
                        </Button>
                      </Link>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

          </div>
        </div>
      </div>
    </div>
  )
} 