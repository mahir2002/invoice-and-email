import { sendEmail } from '@/lib/email';

// Enhanced auth system with subscription tiers and anti-abuse measures
export interface User {
  id: number;
  email: string;
  name: string;
  role: 'admin' | 'manager' | 'user';
  subscription: 'free' | 'basic' | 'pro' | 'enterprise';
  created_at?: string;
  last_login?: string;
  subscription_expires?: string;
  email_verified?: boolean;
  phone?: string;
  phone_verified?: boolean;
  device_fingerprint?: string;
  registration_ip?: string;
  payment_method_verified?: boolean;
}

export interface SubscriptionFeatures {
  maxInvoices: number;
  maxClients: number;
  emailAutomation: boolean;
  aiAssistant: boolean;
  analytics: boolean;
  apiAccess: boolean;
  priority_support: boolean;
}

// Anti-abuse tracking
interface RegistrationAttempt {
  ip: string;
  email: string;
  timestamp: number;
  deviceFingerprint?: string;
}

// Enhanced verification code storage with rate limiting
interface VerificationAttempt {
  email: string;
  timestamp: number;
  attempts: number;
}

// In-memory storage for demo (use Redis/database in production)
let registrationAttempts: RegistrationAttempt[] = [];
let emailVerificationCodes: Map<string, { code: string; expires: number }> = new Map();
let verificationAttempts: Map<string, VerificationAttempt> = new Map();

// Helper function to clear registration attempts (for development)
export function clearRegistrationAttempts(email?: string) {
  if (email) {
    registrationAttempts = registrationAttempts.filter(attempt => attempt.email !== email);
    emailVerificationCodes.delete(email); // Also clear any existing verification codes
  } else {
    registrationAttempts = [];
    emailVerificationCodes.clear();
  }
}

// Helper function to extend verification code expiry (for development)
export function extendVerificationCodeExpiry(email: string) {
  const stored = emailVerificationCodes.get(email);
  if (stored) {
    emailVerificationCodes.set(email, {
      ...stored,
      expires: Date.now() + (60 * 60 * 1000) // Extend to 1 hour for development
    });
    return true;
  }
  return false;
}

// Enhanced mock users with anti-abuse fields
const mockUsers: (User & { password: string })[] = [
  {
    id: 1,
    name: "Demo User",
    email: "demo@autoflow.com",
    role: "user",
    subscription: "free",
    created_at: new Date().toISOString(),
    email_verified: true,
    password: "ZGVtbw==", // base64 for "demo"
  },
  {
    id: 2,
    name: "Pro User", 
    email: "pro@autoflow.com",
    role: "user",
    subscription: "pro",
    created_at: new Date().toISOString(),
    email_verified: true,
    password: "cHJv", // base64 for "pro"
  },
  {
    id: 3,
    name: "Admin User", 
    email: "admin@autoflow.com",
    role: "admin",
    subscription: "enterprise",
    created_at: new Date().toISOString(),
    email_verified: true,
    password: "YWRtaW4=", // base64 for "admin"
  }
];

// Subscription tier definitions
export const SUBSCRIPTION_TIERS: Record<string, SubscriptionFeatures> = {
  free: {
    maxInvoices: 5,
    maxClients: 10,
    emailAutomation: false,
    aiAssistant: false,
    analytics: false,
    apiAccess: false,
    priority_support: false,
  },
  basic: {
    maxInvoices: 50,
    maxClients: 100,
    emailAutomation: true,
    aiAssistant: false,
    analytics: true,
    apiAccess: false,
    priority_support: false,
  },
  pro: {
    maxInvoices: 500,
    maxClients: 1000,
    emailAutomation: true,
    aiAssistant: true,
    analytics: true,
    apiAccess: true,
    priority_support: true,
  },
  enterprise: {
    maxInvoices: -1, // unlimited
    maxClients: -1, // unlimited
    emailAutomation: true,
    aiAssistant: true,
    analytics: true,
    apiAccess: true,
    priority_support: true,
  },
};

// Anti-abuse functions
export function generateDeviceFingerprint(): string {
  // In a real app, collect: browser, OS, screen resolution, timezone, etc.
  if (typeof window !== 'undefined') {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    ctx?.fillText('fingerprint', 10, 10);
    const canvasFingerprint = canvas.toDataURL();
    
    const fingerprint = btoa(JSON.stringify({
      userAgent: navigator.userAgent,
      language: navigator.language,
      platform: navigator.platform,
      screenResolution: `${screen.width}x${screen.height}`,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      canvas: canvasFingerprint.slice(-50), // Last 50 chars of canvas fingerprint
    }));
    
    return fingerprint;
  }
  return 'server-side';
}

export function getClientIP(): string {
  // In production, get real IP from headers/proxy
  return '127.0.0.1'; // Mock IP for demo
}

export function checkRateLimit(email: string, ip: string): { allowed: boolean; reason?: string } {
  // In development, clear old attempts for this email
  if (process.env.NODE_ENV === 'development') {
    clearRegistrationAttempts(email);
    return { allowed: true };
  }

  const now = Date.now();
  const hourAgo = now - (60 * 60 * 1000);
  const dayAgo = now - (24 * 60 * 60 * 1000);
  
  // Clean old attempts
  registrationAttempts = registrationAttempts.filter(attempt => attempt.timestamp > dayAgo);
  
  const recentAttemptsFromIP = registrationAttempts.filter(
    attempt => attempt.ip === ip && attempt.timestamp > hourAgo
  );
  
  const recentAttemptsFromEmail = registrationAttempts.filter(
    attempt => attempt.email === email && attempt.timestamp > dayAgo
  );
  
  // Rate limiting rules
  if (recentAttemptsFromIP.length >= 10) { // Increased from 3 to 10
    return { allowed: false, reason: 'Too many registration attempts from this IP. Please try again later.' };
  }
  
  if (recentAttemptsFromEmail.length >= 3) { // Increased from 1 to 3
    return { allowed: false, reason: 'Too many registration attempts for this email. Please try again later.' };
  }
  
  return { allowed: true };
}

export function checkExistingAccountsByIP(ip: string): User[] {
  // In production, query database for accounts from this IP
  return mockUsers.filter(user => user.registration_ip === ip);
}

export function detectSuspiciousRegistration(userData: {
  email: string;
  ip: string;
  deviceFingerprint: string;
}): { suspicious: boolean; reasons: string[] } {
  const reasons: string[] = [];
  
  // Check for similar device fingerprints
  const similarDevices = mockUsers.filter(user => 
    user.device_fingerprint === userData.deviceFingerprint && 
    user.subscription === 'free'
  );
  
  if (similarDevices.length > 0) {
    reasons.push('Device fingerprint matches existing free account');
  }
  
  // Check for disposable email domains
  const disposableEmailDomains = [
    'tempmail.org', '10minutemail.com', 'guerrillamail.com', 
    'mailinator.com', 'throwaway.email'
  ];
  
  const emailDomain = userData.email.split('@')[1]?.toLowerCase();
  if (disposableEmailDomains.includes(emailDomain)) {
    reasons.push('Disposable email domain detected');
  }
  
  // Check for accounts from same IP
  const accountsFromIP = checkExistingAccountsByIP(userData.ip);
  if (accountsFromIP.length >= 2) {
    reasons.push('Multiple accounts detected from this IP address');
  }
  
  return {
    suspicious: reasons.length > 0,
    reasons
  };
}

export function generateEmailVerificationCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

export function checkVerificationRateLimit(email: string): { allowed: boolean; reason?: string } {
  const now = Date.now();
  const attempt = verificationAttempts.get(email);
  
  if (attempt) {
    // Reset attempts after 1 hour
    if (now - attempt.timestamp > 60 * 60 * 1000) {
      verificationAttempts.set(email, { email, timestamp: now, attempts: 1 });
      return { allowed: true };
    }
    
    // Limit to 5 attempts per hour
    if (attempt.attempts >= 5) {
      const timeLeft = Math.ceil((60 * 60 * 1000 - (now - attempt.timestamp)) / 1000 / 60);
      return { 
        allowed: false, 
        reason: `Too many attempts. Please try again in ${timeLeft} minutes.` 
      };
    }
    
    attempt.attempts++;
    return { allowed: true };
  }
  
  verificationAttempts.set(email, { email, timestamp: now, attempts: 1 });
  return { allowed: true };
}

export async function sendVerificationEmail(email: string, code: string): Promise<boolean> {
  try {
    // Check rate limit before sending
    const rateLimit = checkVerificationRateLimit(email);
    if (!rateLimit.allowed) {
      console.error('Rate limit exceeded for email:', email);
      return false;
    }

    console.log('Sending verification email to:', email);
    const result = await sendEmail({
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
          <p style="color: #6b7280; font-size: 14px; margin-top: 20px;">Note: You have 5 attempts per hour to verify your email.</p>
        </div>
      `,
    });

    console.log('Verification email send result:', result);

    if (!result.success) {
      console.error('Failed to send verification email:', result.error);
      return false;
    }

    // Store code with 15-minute expiry
    emailVerificationCodes.set(email, {
      code,
      expires: Date.now() + (15 * 60 * 1000)
    });

    return true;
  } catch (error) {
    console.error('Verification email error:', {
      error,
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    });
    return false;
  }
}

export function verifyEmailCode(email: string, code: string): { success: boolean; reason?: string } {
  const stored = emailVerificationCodes.get(email);
  
  if (!stored) {
    return { success: false, reason: 'No verification code found. Please request a new code.' };
  }
  
  if (Date.now() > stored.expires) {
    emailVerificationCodes.delete(email);
    return { success: false, reason: 'Verification code has expired. Please request a new code.' };
  }
  
  if (stored.code !== code.toUpperCase()) {
    return { success: false, reason: 'Invalid verification code. Please try again.' };
  }
  
  emailVerificationCodes.delete(email);
  return { success: true };
}

// Simple password hashing simulation
export function hashPassword(password: string): string {
  return Buffer.from(password).toString('base64');
}

export function comparePasswords(password: string, hashedPassword: string): boolean {
  return Buffer.from(password).toString('base64') === hashedPassword;
}

// Token management
export function generateToken(user: User): string {
  return `auth_token_${user.id}_${Date.now()}`;
}

export function verifyToken(token: string): User | null {
  const match = token.match(/auth_token_(\d+)_/);
  if (match) {
    const userId = parseInt(match[1]);
    const user = mockUsers.find(user => user.id === userId);
    if (user) {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    }
  }
  return null;
}

// Enhanced authentication functions
export async function login(email: string, password: string): Promise<{ user: User; token: string } | null> {
  const user = mockUsers.find(u => u.email === email);
  if (!user) return null;

  const isValidPassword = comparePasswords(password, user.password);
  if (!isValidPassword) return null;

  // Check if email is verified (except for demo accounts)
  if (!user.email_verified && !email.includes('@autoflow.com')) {
    throw new Error('Please verify your email before signing in.');
  }

  // Update last login
  user.last_login = new Date().toISOString();

  const { password: _, ...userWithoutPassword } = user;
  const token = generateToken(userWithoutPassword);
  
  return { user: userWithoutPassword, token };
}

export async function register(userData: {
  email: string;
  password: string;
  name: string;
  subscription?: 'free' | 'basic' | 'pro' | 'enterprise';
  requireVerification?: boolean;
}): Promise<{ user: User; token: string; requiresVerification?: boolean } | { error: string }> {
  const existingUser = mockUsers.find(u => u.email === userData.email);
  if (existingUser) {
    return { error: 'Email already registered' };
  }

  const ip = getClientIP();
  const deviceFingerprint = generateDeviceFingerprint();
  
  // Rate limiting check
  const rateLimitCheck = checkRateLimit(userData.email, ip);
  if (!rateLimitCheck.allowed) {
    return { error: rateLimitCheck.reason! };
  }
  
  // Record registration attempt
  registrationAttempts.push({
    ip,
    email: userData.email,
    timestamp: Date.now(),
    deviceFingerprint
  });
  
  // Suspicious activity detection
  const suspiciousCheck = detectSuspiciousRegistration({
    email: userData.email,
    ip,
    deviceFingerprint
  });
  
  if (suspiciousCheck.suspicious) {
    return { 
      error: `Registration blocked: ${suspiciousCheck.reasons.join(', ')}. Please contact support if this is an error.` 
    };
  }
  
  // For free accounts, require email verification
  const requiresVerification = userData.subscription === 'free' || !userData.subscription;
  
  if (requiresVerification && userData.requireVerification !== false) {
    const verificationCode = generateEmailVerificationCode();
    const emailSent = await sendVerificationEmail(userData.email, verificationCode);
    
    if (!emailSent) {
      return { error: 'Failed to send verification email. Please try again.' };
    }

    // Create a temporary user that needs verification
    const tempUser = {
      id: mockUsers.length + 1,
      email: userData.email,
      name: userData.name,
      role: 'user' as const,
      subscription: userData.subscription || 'free' as const,
      password: hashPassword(userData.password),
      created_at: new Date().toISOString(),
      email_verified: false,
      registration_ip: ip,
      device_fingerprint: deviceFingerprint,
    };

    // Store the temporary user
    mockUsers.push(tempUser);
    
    return { 
      user: null as any, 
      token: null as any, 
      requiresVerification: true 
    };
  }

  const hashedPassword = hashPassword(userData.password);
  const newUser = {
    id: mockUsers.length + 1,
    email: userData.email,
    name: userData.name,
    role: 'user' as const,
    subscription: userData.subscription || 'free' as const,
    password: hashedPassword,
    created_at: new Date().toISOString(),
    email_verified: !requiresVerification,
    registration_ip: ip,
    device_fingerprint: deviceFingerprint,
  };

  mockUsers.push(newUser);

  const { password, ...userWithoutPassword } = newUser;
  const token = generateToken(userWithoutPassword);
  
  return { user: userWithoutPassword, token };
}

export async function verifyEmail(email: string, code: string): Promise<{ user: User; token: string } | { error: string }> {
  if (!verifyEmailCode(email, code).success) {
    return { error: 'Invalid or expired verification code' };
  }
  
  // Find pending user or create verified user
  const existingUser = mockUsers.find(u => u.email === email);
  if (existingUser) {
    existingUser.email_verified = true;
    const { password, ...userWithoutPassword } = existingUser;
    const token = generateToken(userWithoutPassword);
    return { user: userWithoutPassword, token };
  }
  
  return { error: 'User not found' };
}

export async function getUserById(id: number): Promise<User | null> {
  const user = mockUsers.find(u => u.id === id);
  if (!user) return null;

  const { password, ...userWithoutPassword } = user;
  return userWithoutPassword;
}

// Subscription management
export function getUserFeatures(user: User): SubscriptionFeatures {
  return SUBSCRIPTION_TIERS[user.subscription] || SUBSCRIPTION_TIERS.free;
}

export function hasFeatureAccess(user: User, feature: keyof SubscriptionFeatures): boolean {
  const features = getUserFeatures(user);
  return features[feature] === true || features[feature] === -1;
}

export function checkUsageLimits(user: User, type: 'invoices' | 'clients', currentCount: number): boolean {
  const features = getUserFeatures(user);
  const limit = type === 'invoices' ? features.maxInvoices : features.maxClients;
  
  if (limit === -1) return true; // unlimited
  return currentCount < limit;
}

// Generate token for sub-applications
export function generateSubAppToken(user: User, targetApp: string): string {
  return `${targetApp}_token_${user.id}_${user.subscription}`;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  subscription?: 'free' | 'basic' | 'pro' | 'enterprise';
} 