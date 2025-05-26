"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { NaturalLanguageInvoice } from "@/components/natural-language-invoice";
import { UpgradePrompt } from "@/components/upgrade-prompt";
import { User } from "@/lib/auth";
import { getSubscriptionLimits } from "@/lib/subscription-limits";
import { Loader2, Brain } from "lucide-react";

export default function AIPage() {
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
      <div className="flex flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-muted-foreground">Loading AI Assistant...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!user || !subscriptionLimits) {
    return null;
  }

  const aiAccess = subscriptionLimits.canUseAI();

  if (!aiAccess.canAccess) {
    return (
      <div className="flex flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold md:text-2xl flex items-center space-x-2">
              <Brain className="h-6 w-6" />
              <span>AI Assistant</span>
            </h1>
            <p className="text-sm text-muted-foreground">
              Create invoices using natural language descriptions
            </p>
          </div>
        </div>

        <div className="max-w-2xl mx-auto w-full">
          <UpgradePrompt
            currentPlan={user.subscription}
            feature="AI Assistant"
            reason={aiAccess.reason || "AI Assistant requires a Pro plan"}
            suggestedPlan={aiAccess.upgradeRequired as 'basic' | 'pro' | 'enterprise'}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 p-4 md:gap-8 md:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold md:text-2xl flex items-center space-x-2">
            <Brain className="h-6 w-6 text-purple-600" />
            <span>AI Assistant</span>
            <span className="text-sm bg-purple-100 text-purple-800 px-2 py-1 rounded-full">
              Pro Feature
            </span>
          </h1>
          <p className="text-sm text-muted-foreground">
            Create invoices using natural language descriptions
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto w-full">
        <NaturalLanguageInvoice />
      </div>
    </div>
  );
} 