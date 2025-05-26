"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link"
import { LogOut, Home } from "lucide-react"
import { Button } from "@/components/ui/button"
import { User, SUBSCRIPTION_TIERS, getUserFeatures } from "@/lib/auth"
import DashboardClient from "./DashboardClient"
import { useCurrentUser } from "@/hooks/use-current-user"

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: isLoading } = useCurrentUser();
  const [activeApps, setActiveApps] = useState(1); // This would come from an API in production

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include"
      });
      router.push("/");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect to login via the hook
  }

  const features = getUserFeatures(user);
  const nextTier = user.subscription === 'free' ? 'basic' : 
                  user.subscription === 'basic' ? 'pro' : 
                  user.subscription === 'pro' ? 'enterprise' : null;
  const nextTierFeatures = nextTier ? SUBSCRIPTION_TIERS[nextTier] : null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">HQ</span>
                </div>
                <span className="text-xl font-semibold text-gray-900">Business Hub</span>
              </div>
              <Button variant="outline" size="sm" className="flex items-center space-x-2">
                <Home className="h-4 w-4" />
                <span>Home</span>
              </Button>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-700">{user.name}</span>
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full capitalize">
                  {user.subscription}
                </span>
                <span className="text-xs text-gray-500">{user.role}</span>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleLogout}
                className="flex items-center space-x-2"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Welcome Section */}
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Welcome back, {user.name}!</h1>
            <p className="mt-1 text-gray-500">Access your business tools and manage your workflows from one place.</p>
          </div>

          {/* Subscription Features */}
          <div>
            <h2 className="text-lg font-medium text-gray-900 mb-4">Your Subscription</h2>
            <div className="grid grid-cols-4 gap-4">
              <div className="bg-white rounded-lg p-4 border">
                <div className="text-2xl font-bold text-blue-600 mb-2">
                  {features.maxInvoices === -1 ? '∞' : features.maxInvoices}
                </div>
                <div className="text-sm text-gray-600">Max Invoices</div>
              </div>
              <div className="bg-white rounded-lg p-4 border">
                <div className="text-2xl font-bold text-green-600 mb-2">
                  {features.maxClients === -1 ? '∞' : features.maxClients}
                </div>
                <div className="text-sm text-gray-600">Max Clients</div>
              </div>
              <div className="bg-white rounded-lg p-4 border">
                <div className="text-2xl font-bold text-gray-600 mb-2">
                  {features.aiAssistant ? '✓' : '✕'}
                </div>
                <div className="text-sm text-gray-600">AI Assistant</div>
              </div>
              <div className="bg-white rounded-lg p-4 border">
                <div className="text-2xl font-bold text-gray-600 mb-2">
                  {features.emailAutomation ? '✓' : '✕'}
                </div>
                <div className="text-sm text-gray-600">Email Automation</div>
              </div>
            </div>
            {nextTier && (
              <div className="mt-4 bg-blue-50 p-4 rounded-lg">
                <p className="text-blue-700 font-medium">Upgrade to {nextTier} to unlock more features!</p>
                <p className="text-blue-600 text-sm mt-1">
                  Get {!features.emailAutomation && 'email automation, '}
                  {!features.aiAssistant && 'AI assistance, '}
                  and {nextTierFeatures?.maxInvoices === -1 ? 'unlimited' : `up to ${nextTierFeatures?.maxInvoices}`} invoices.
                </p>
                <Link href="/plans" className="text-blue-600 hover:text-blue-700 text-sm font-medium mt-2 inline-block">
                  View Plans →
                </Link>
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white rounded-lg p-4 border">
              <div className="flex items-center space-x-3">
                <div className="h-8 w-8 bg-purple-100 rounded-lg flex items-center justify-center">
                  <span className="text-purple-600 font-medium">{activeApps}</span>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-900">Active Applications</div>
                  <div className="text-2xl font-bold">{activeApps}</div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 border">
              <div className="flex items-center space-x-3">
                <div className="h-8 w-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <span className="text-green-600 font-medium">{user.subscription.charAt(0).toUpperCase()}</span>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-900">Account Type</div>
                  <div className="text-2xl font-bold capitalize">{user.subscription}</div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 border">
              <div className="flex items-center space-x-3">
                <div className="h-8 w-8 bg-gray-100 rounded-lg flex items-center justify-center">
                  <span className="text-gray-600 font-medium">{user.role.charAt(0).toUpperCase()}</span>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-900">Role</div>
                  <div className="text-2xl font-bold capitalize">{user.role}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Applications */}
          <DashboardClient user={user} />
        </div>
      </main>
    </div>
  );
} 