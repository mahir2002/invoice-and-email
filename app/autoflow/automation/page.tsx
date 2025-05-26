"use client";

import { useEffect, useState, Suspense } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Plus, Mail, Loader2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { getWorkflows } from '@/app/actions/workflows'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatDistanceToNow } from 'date-fns'
import { Skeleton } from '@/components/ui/skeleton'
import { UpgradePrompt } from '@/components/upgrade-prompt'
import { User } from '@/lib/auth'
import { getSubscriptionLimits } from '@/lib/subscription-limits'

function WorkflowsList() {
  const [workflows, setWorkflows] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchWorkflows() {
      try {
        const { success, workflows, message } = await getWorkflows()
        if (success) {
          setWorkflows(workflows || [])
        } else {
          setError(message || "Failed to load workflows")
        }
      } catch (err) {
        setError("Failed to load workflows")
      } finally {
        setIsLoading(false)
      }
    }

    fetchWorkflows()
  }, [])

  if (isLoading) {
    return <WorkflowsListSkeleton />
  }

  if (error) {
    return <div className="text-destructive">{error}</div>
  }

  if (!workflows || workflows.length === 0) {
    return (
      <div className="text-center p-8">
        <h3 className="text-xl font-semibold mb-2">No workflows found</h3>
        <p className="text-muted-foreground mb-4">
          Create your first workflow to automate your business processes
        </p>
        <Link href="/autoflow/automation/create">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Create Workflow
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {workflows.map((workflow) => (
        <Link href={`/autoflow/automation/${workflow.id}`} key={workflow.id}>
          <Card className="h-full hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <CardTitle className="text-lg">{workflow.name}</CardTitle>
                <Badge variant={workflow.is_active ? "default" : "outline"}>
                  {workflow.is_active ? "Active" : "Inactive"}
                </Badge>
              </div>
              <CardDescription className="line-clamp-2">
                {workflow.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Trigger:</span>
                  <span className="font-medium">
                    {workflow.trigger_type.replace('_', ' ')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Created:</span>
                  <span>
                    {formatDistanceToNow(new Date(workflow.created_at), { addSuffix: true })}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  )
}

function WorkflowsListSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array(6).fill(0).map((_, i) => (
        <Card key={i} className="h-full">
          <CardHeader className="pb-2">
            <div className="flex justify-between items-start">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-6 w-16" />
            </div>
            <Skeleton className="h-4 w-full mt-2" />
            <Skeleton className="h-4 w-3/4 mt-1" />
          </CardHeader>
          <CardContent>
            <div className="flex flex-col space-y-3">
              <div className="flex justify-between">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-24" />
              </div>
              <div className="flex justify-between">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export default function AutomationPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [subscriptionLimits, setSubscriptionLimits] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Get user from localStorage
    const userData = localStorage.getItem("user");
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      setSubscriptionLimits(getSubscriptionLimits(parsedUser));
    } else {
      router.push("/login");
    }
    setIsLoading(false);
  }, [router]);

  if (isLoading) {
    return (
      <div className="container py-6">
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-muted-foreground">Loading Email Automation...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!user || !subscriptionLimits) {
    return null;
  }

  const emailAccess = subscriptionLimits.canUseEmailAutomation();

  if (!emailAccess.canAccess) {
    return (
      <div className="container py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight flex items-center space-x-3">
              <Mail className="h-8 w-8" />
              <span>Email Automation</span>
            </h1>
            <p className="text-muted-foreground">
              Automate your business processes and communications
            </p>
          </div>
        </div>

        <div className="max-w-2xl mx-auto">
          <UpgradePrompt
            currentPlan={user.subscription}
            feature="Email Automation"
            reason={emailAccess.reason || "Email automation requires a Basic plan or higher"}
            suggestedPlan={emailAccess.upgradeRequired as 'basic' | 'pro' | 'enterprise'}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="container py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center space-x-3">
            <Mail className="h-8 w-8 text-blue-600" />
            <span>Email Automation</span>
            <span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
              {user.subscription === 'basic' ? 'Basic' : 'Pro'} Feature
            </span>
          </h1>
          <p className="text-muted-foreground">
            Automate your business processes and communications
          </p>
        </div>
        <Button asChild>
          <Link href="/autoflow/automation/create">
            <Plus className="mr-2 h-4 w-4" />
            Create Workflow
          </Link>
        </Button>
      </div>

      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Workflows</h2>
        <WorkflowsList />
      </div>
    </div>
  )
}
