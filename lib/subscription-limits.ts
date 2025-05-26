import { User, getUserFeatures } from "./auth";
import { query } from "./db";

export interface FeatureAccess {
  canAccess: boolean;
  reason?: string;
  upgradeRequired?: string;
  currentUsage?: number;
  limit?: number;
}

export interface UsageLimits {
  invoices: number;
  clients: number;
  aiAssistantUsed: number;
  emailsSent: number;
}

// Get current usage from database
const getCurrentUsage = async (userId: number): Promise<UsageLimits> => {
  try {
    const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM format
    
    // Get or create usage record for current month
    const [usageRows] = await Promise.all([
      query(`
        SELECT 
          invoices_created,
          clients_added,
          emails_sent,
          ai_assistant_requests
        FROM user_usage 
        WHERE user_id = ? AND month_year = ?
      `, [userId, currentMonth])
    ]);

    let usage = {
      invoices: 0,
      clients: 0,
      aiAssistantUsed: 0,
      emailsSent: 0
    };

    if (Array.isArray(usageRows) && usageRows.length > 0) {
      const row = usageRows[0] as any;
      usage = {
        invoices: row.invoices_created || 0,
        clients: row.clients_added || 0,
        aiAssistantUsed: row.ai_assistant_requests || 0,
        emailsSent: row.emails_sent || 0
      };
    } else {
      // Create initial usage record if it doesn't exist
      await query(`
        INSERT INTO user_usage (user_id, month_year, invoices_created, clients_added, emails_sent, ai_assistant_requests)
        VALUES (?, ?, 0, 0, 0, 0)
        ON DUPLICATE KEY UPDATE last_updated = CURRENT_TIMESTAMP
      `, [userId, currentMonth]);
    }

    // Get total client count (not monthly, but total)
    const clientRows = await query(`
      SELECT COUNT(*) as total_clients
      FROM clients
      WHERE created_by = ?
    `, [userId]);

    if (Array.isArray(clientRows) && clientRows.length > 0) {
      usage.clients = (clientRows[0] as any).total_clients || 0;
    }

    return usage;
  } catch (error) {
    console.error("Error fetching usage data:", error);
    // Return safe defaults on error
    return {
      invoices: 0,
      clients: 0,
      aiAssistantUsed: 0,
      emailsSent: 0
    };
  }
};

// Track usage when actions are performed
export async function trackUsage(userId: number, type: 'invoice' | 'client' | 'ai_request' | 'email_sent', count: number = 1): Promise<void> {
  try {
    const currentMonth = new Date().toISOString().slice(0, 7);
    
    const updateField = {
      'invoice': 'invoices_created',
      'client': 'clients_added', 
      'ai_request': 'ai_assistant_requests',
      'email_sent': 'emails_sent'
    }[type];

    await query(`
      INSERT INTO user_usage (user_id, month_year, ${updateField})
      VALUES (?, ?, ?)
      ON DUPLICATE KEY UPDATE 
        ${updateField} = ${updateField} + VALUES(${updateField}),
        last_updated = CURRENT_TIMESTAMP
    `, [userId, currentMonth, count]);
  } catch (error) {
    console.error("Error tracking usage:", error);
    // Don't throw error to avoid breaking the main operation
  }
}

export class SubscriptionLimits {
  private user: User;
  private features: any;
  private usage: UsageLimits | null = null;

  constructor(user: User) {
    this.user = user;
    this.features = getUserFeatures(user);
  }

  private async getUsage(): Promise<UsageLimits> {
    if (!this.usage) {
      this.usage = await getCurrentUsage(this.user.id);
    }
    return this.usage;
  }

  // Invoice limits
  async canCreateInvoice(): Promise<FeatureAccess> {
    if (this.features.maxInvoices === -1) {
      return { canAccess: true };
    }
    
    const usage = await this.getUsage();
    
    if (usage.invoices >= this.features.maxInvoices) {
      return {
        canAccess: false,
        reason: `You've reached your invoice limit (${this.features.maxInvoices})`,
        upgradeRequired: this.user.subscription === 'free' ? 'basic' : 'pro',
        currentUsage: usage.invoices,
        limit: this.features.maxInvoices
      };
    }
    
    return {
      canAccess: true,
      currentUsage: usage.invoices,
      limit: this.features.maxInvoices
    };
  }

  // Client limits
  async canAddClient(): Promise<FeatureAccess> {
    if (this.features.maxClients === -1) {
      return { canAccess: true };
    }
    
    const usage = await this.getUsage();
    
    if (usage.clients >= this.features.maxClients) {
      return {
        canAccess: false,
        reason: `You've reached your client limit (${this.features.maxClients})`,
        upgradeRequired: this.user.subscription === 'free' ? 'basic' : 'pro',
        currentUsage: usage.clients,
        limit: this.features.maxClients
      };
    }
    
    return {
      canAccess: true,
      currentUsage: usage.clients,
      limit: this.features.maxClients
    };
  }

  // AI Assistant access
  canUseAI(): FeatureAccess {
    if (!this.features.aiAssistant) {
      return {
        canAccess: false,
        reason: "AI Assistant is not available in your plan",
        upgradeRequired: 'pro'
      };
    }
    
    return { canAccess: true };
  }

  // Email automation access
  canUseEmailAutomation(): FeatureAccess {
    if (!this.features.emailAutomation) {
      return {
        canAccess: false,
        reason: "Email automation is not available in your plan",
        upgradeRequired: 'basic'
      };
    }
    
    return { canAccess: true };
  }

  // Analytics access
  canViewAnalytics(): FeatureAccess {
    if (!this.features.analytics) {
      return {
        canAccess: false,
        reason: "Analytics are not available in your plan",
        upgradeRequired: 'basic'
      };
    }
    
    return { canAccess: true };
  }

  // API access
  canUseAPI(): FeatureAccess {
    if (!this.features.apiAccess) {
      return {
        canAccess: false,
        reason: "API access is not available in your plan",
        upgradeRequired: 'pro'
      };
    }
    
    return { canAccess: true };
  }

  // Get usage statistics for dashboard
  async getUsageStats() {
    const usage = await this.getUsage();
    
    return {
      invoices: {
        current: usage.invoices,
        limit: this.features.maxInvoices,
        percentage: this.features.maxInvoices === -1 ? 0 : (usage.invoices / this.features.maxInvoices) * 100
      },
      clients: {
        current: usage.clients,
        limit: this.features.maxClients,
        percentage: this.features.maxClients === -1 ? 0 : (usage.clients / this.features.maxClients) * 100
      },
      features: {
        aiAssistant: this.features.aiAssistant,
        emailAutomation: this.features.emailAutomation,
        analytics: this.features.analytics,
        apiAccess: this.features.apiAccess,
        prioritySupport: this.features.priority_support
      }
    };
  }

  // Get upgrade suggestions
  async getUpgradeSuggestions(): Promise<string[]> {
    const suggestions: string[] = [];
    const usage = await this.getUsage();
    
    if (this.user.subscription === 'free') {
      if (usage.invoices >= this.features.maxInvoices * 0.8) {
        suggestions.push("You're approaching your invoice limit. Upgrade to Basic for 10x more invoices!");
      }
      if (usage.clients >= this.features.maxClients * 0.8) {
        suggestions.push("You're approaching your client limit. Upgrade to Basic for 10x more clients!");
      }
      suggestions.push("Unlock email automation with Basic plan");
      suggestions.push("Get AI-powered invoice creation with Pro plan");
    }
    
    if (this.user.subscription === 'basic') {
      if (usage.invoices >= this.features.maxInvoices * 0.8) {
        suggestions.push("You're approaching your invoice limit. Upgrade to Pro for 10x more invoices!");
      }
      suggestions.push("Unlock AI Assistant with Pro plan");
      suggestions.push("Get API access with Pro plan");
    }
    
    return suggestions;
  }
}

// Helper function to get subscription limits for a user
export function getSubscriptionLimits(user: User): SubscriptionLimits {
  return new SubscriptionLimits(user);
}

// Subscription tier pricing
export const SUBSCRIPTION_PRICING = {
  free: { price: 0, name: 'Free' },
  basic: { price: 29, name: 'Basic' },
  pro: { price: 99, name: 'Pro' },
  enterprise: { price: 299, name: 'Enterprise' }
};

// Feature comparison for upgrade prompts
export const FEATURE_COMPARISON = {
  invoices: {
    free: 5,
    basic: 50,
    pro: 500,
    enterprise: 'Unlimited'
  },
  clients: {
    free: 10,
    basic: 100,
    pro: 1000,
    enterprise: 'Unlimited'
  },
  emailAutomation: {
    free: false,
    basic: true,
    pro: true,
    enterprise: true
  },
  aiAssistant: {
    free: false,
    basic: false,
    pro: true,
    enterprise: true
  },
  analytics: {
    free: false,
    basic: true,
    pro: true,
    enterprise: true
  },
  apiAccess: {
    free: false,
    basic: false,
    pro: true,
    enterprise: true
  }
}; 