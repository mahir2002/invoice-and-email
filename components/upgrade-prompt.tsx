"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Crown, Zap, TrendingUp, Lock, ArrowRight } from "lucide-react";
import { SUBSCRIPTION_PRICING, FEATURE_COMPARISON } from "@/lib/subscription-limits";

interface UpgradePromptProps {
  currentPlan: 'free' | 'basic' | 'pro' | 'enterprise';
  feature: string;
  reason: string;
  suggestedPlan: 'basic' | 'pro' | 'enterprise';
  className?: string;
}

export function UpgradePrompt({ 
  currentPlan, 
  feature, 
  reason, 
  suggestedPlan,
  className = ""
}: UpgradePromptProps) {
  const getPlanIcon = (plan: string) => {
    switch (plan) {
      case 'basic': return <Zap className="h-5 w-5 text-blue-700" />;
      case 'pro': return <TrendingUp className="h-5 w-5 text-purple-700" />;
      case 'enterprise': return <Crown className="h-5 w-5 text-amber-600" />;
      default: return <Lock className="h-4 w-4 text-gray-600" />;
    }
  };

  const getPlanColor = (plan: string) => {
    switch (plan) {
      case 'basic': return 'from-blue-50 to-blue-100 border-blue-300 shadow-blue-100/50';
      case 'pro': return 'from-purple-50 to-purple-100 border-purple-300 shadow-purple-100/50';
      case 'enterprise': return 'from-amber-50 to-amber-100 border-amber-300 shadow-amber-100/50';
      default: return 'from-gray-50 to-gray-100 border-gray-300 shadow-gray-100/50';
    }
  };

  const getButtonGradient = (plan: string) => {
    switch (plan) {
      case 'basic': return 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg shadow-blue-500/25';
      case 'pro': return 'bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 shadow-lg shadow-purple-500/25';
      case 'enterprise': return 'bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 shadow-lg shadow-amber-500/25';
      default: return 'bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 shadow-lg shadow-gray-500/25';
    }
  };

  const getFeatureValue = (feature: string, plan: string) => {
    const featureMap: any = FEATURE_COMPARISON;
    const featureKey = feature.toLowerCase().replace(' ', '');
    
    if (featureMap[featureKey]) {
      const value = featureMap[featureKey][plan as keyof typeof featureMap[typeof featureKey]];
      if (typeof value === 'boolean') {
        return value ? <span className="text-green-700 font-semibold">✓</span> : <span className="text-red-500 font-semibold">✗</span>;
      }
      return <span className="text-gray-900 font-semibold">{value}</span>;
    }
    return <span className="text-green-700 font-semibold">Available</span>;
  };

  return (
    <Card className={`bg-gradient-to-br ${getPlanColor(suggestedPlan)} border-2 shadow-xl ${className}`}>
      <CardHeader className="pb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-white/80 rounded-lg">
            <Lock className="h-5 w-5 text-gray-700" />
          </div>
          <div className="flex-1">
            <CardTitle className="text-xl font-bold text-gray-900">Feature Locked</CardTitle>
            <Badge variant="secondary" className="mt-1 bg-white/80 text-gray-700 font-medium">
              {SUBSCRIPTION_PRICING[currentPlan].name} Plan
            </Badge>
          </div>
        </div>
        <CardDescription className="text-base font-medium text-gray-800 mt-3 leading-relaxed">
          {reason}
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Upgrade Card */}
        <div className="bg-white rounded-xl p-6 border-2 border-white/60 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              {getPlanIcon(suggestedPlan)}
              <h3 className="text-lg font-bold text-gray-900 capitalize">{suggestedPlan} Plan</h3>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-gray-900">${SUBSCRIPTION_PRICING[suggestedPlan].price}</p>
              <p className="text-sm font-medium text-gray-600">/month</p>
            </div>
          </div>
          
          {/* Feature comparison */}
          <div className="space-y-3 mb-6">
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-700">Invoices:</span>
              <span className="text-sm">{getFeatureValue('invoices', suggestedPlan)}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-700">Clients:</span>
              <span className="text-sm">{getFeatureValue('clients', suggestedPlan)}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-700">Email Automation:</span>
              <span className="text-sm">{getFeatureValue('emailAutomation', suggestedPlan)}</span>
            </div>
            {suggestedPlan === 'pro' && (
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-700">AI Assistant:</span>
                <span className="text-sm">{getFeatureValue('aiAssistant', suggestedPlan)}</span>
              </div>
            )}
          </div>
          
          <Link href="/pricing" className="w-full">
            <Button className={`w-full font-semibold text-white transition-all duration-200 ${getButtonGradient(suggestedPlan)}`}>
              Upgrade Now
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>

        {/* Additional benefits */}
        <div className="text-center bg-white/50 rounded-lg p-3">
          <p className="text-sm font-medium text-gray-800">
            ✨ Upgrade now and unlock all {suggestedPlan} features instantly
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

interface UsageLimitWarningProps {
  feature: string;
  current: number;
  limit: number;
  percentage: number;
  upgradeUrl?: string;
}

export function UsageLimitWarning({ 
  feature, 
  current, 
  limit, 
  percentage,
  upgradeUrl = "/pricing"
}: UsageLimitWarningProps) {
  const getWarningColor = () => {
    if (percentage >= 90) return 'border-red-300 bg-red-50 shadow-red-100/50';
    if (percentage >= 70) return 'border-amber-300 bg-amber-50 shadow-amber-100/50';
    return 'border-blue-300 bg-blue-50 shadow-blue-100/50';
  };

  const getWarningIcon = () => {
    if (percentage >= 90) return <Lock className="h-4 w-4 text-red-700" />;
    if (percentage >= 70) return <TrendingUp className="h-4 w-4 text-amber-700" />;
    return <Zap className="h-4 w-4 text-blue-700" />;
  };

  const getTextColor = () => {
    if (percentage >= 90) return 'text-red-800';
    if (percentage >= 70) return 'text-amber-800';
    return 'text-blue-800';
  };

  if (percentage < 70) return null;

  return (
    <Card className={`${getWarningColor()} border-2 shadow-lg`}>
      <CardContent className="p-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-white/80 rounded-lg">
            {getWarningIcon()}
          </div>
          <div className="flex-1">
            <p className={`text-sm font-semibold ${getTextColor()}`}>
              {percentage >= 90 ? `${feature} limit reached` : `Approaching ${feature.toLowerCase()} limit`}
            </p>
            <p className="text-xs font-medium text-gray-700 mt-1">
              {current} of {limit} {feature.toLowerCase()} used ({Math.round(percentage)}%)
            </p>
          </div>
          <Link href={upgradeUrl}>
            <Button size="sm" variant="outline" className="font-medium border-2 hover:bg-white">
              Upgrade
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
} 