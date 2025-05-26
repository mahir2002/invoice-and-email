# Anti-Abuse Protection Guide

## 🔒 **Overview**

This guide documents the comprehensive anti-abuse measures implemented in AutoFlow to prevent users from creating multiple free accounts to bypass trial limitations.

## 🛡️ **Implemented Protections**

### 1. **Email Verification System**
- **Requirement**: All free accounts must verify their email before activation
- **Implementation**: 6-digit verification codes sent via email
- **Expiry**: Codes expire after 15 minutes
- **Bypass**: Paid accounts get instant access without verification

**Files:**
- `lib/auth.ts` - Verification logic
- `app/verify-email/page.tsx` - Verification interface
- `app/register/page.tsx` - Registration flow integration

### 2. **Rate Limiting**
- **IP-based limits**: Maximum 3 registration attempts per IP per hour
- **Email-based limits**: 1 registration attempt per email per 24 hours
- **Cleanup**: Old attempts automatically cleaned after 24 hours

**Configuration:**
```typescript
// Rate limiting rules in lib/auth.ts
if (recentAttemptsFromIP.length >= 3) {
  return { allowed: false, reason: 'Too many registration attempts from this IP' };
}
```

### 3. **Device Fingerprinting**
- **Data collected**: Browser, OS, screen resolution, timezone, canvas fingerprint
- **Purpose**: Detect same device creating multiple accounts
- **Storage**: Stored with user account for comparison

**Implementation:**
```typescript
const fingerprint = btoa(JSON.stringify({
  userAgent: navigator.userAgent,
  language: navigator.language,
  platform: navigator.platform,
  screenResolution: `${screen.width}x${screen.height}`,
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  canvas: canvasFingerprint.slice(-50)
}));
```

### 4. **Disposable Email Detection**
- **Blocked domains**: Common disposable email services
- **List includes**: tempmail.org, 10minutemail.com, guerrillamail.com, mailinator.com, throwaway.email
- **Response**: Registration blocked with clear error message

### 5. **IP Address Tracking**
- **Purpose**: Detect multiple accounts from same IP
- **Limit**: Maximum 2 free accounts per IP address
- **Admin visibility**: All registrations tracked by IP

### 6. **Suspicious Pattern Detection**
- **Multi-factor analysis**: Combines IP, device fingerprint, email patterns
- **Automatic blocking**: Suspicious registrations blocked automatically
- **Admin alerts**: High-severity events flagged for review

## 📊 **Admin Security Dashboard**

### Access
- **URL**: `/admin/security`
- **Permission**: Admin role required
- **Auto-redirect**: Non-admin users redirected to dashboard

### Features
- **Real-time monitoring**: Live security events
- **Event categorization**: Blocked registrations, rate limits, suspicious devices
- **Severity levels**: Low, medium, high priority events
- **Historical data**: 24-hour and total event counts

## 🚨 **Security Events Types**

### Blocked Registration
- **Trigger**: Multiple blocking criteria met
- **Severity**: Medium to High
- **Action**: Registration prevented, event logged

### Rate Limit Hit
- **Trigger**: Too many attempts from IP/email
- **Severity**: High
- **Action**: Temporary block, cooldown period

### Suspicious Device
- **Trigger**: Device fingerprint matches existing free account
- **Severity**: High
- **Action**: Registration blocked, admin notified

### Disposable Email
- **Trigger**: Known disposable email domain detected
- **Severity**: Medium
- **Action**: Registration blocked, user educated

## 🔧 **Production Recommendations**

### 1. **Database Storage**
Replace in-memory storage with persistent database:
```sql
-- Registration attempts table
CREATE TABLE registration_attempts (
  id UUID PRIMARY KEY,
  ip_address INET NOT NULL,
  email VARCHAR(255) NOT NULL,
  device_fingerprint TEXT,
  timestamp TIMESTAMP NOT NULL,
  blocked BOOLEAN DEFAULT FALSE,
  reason TEXT
);

-- User security data
ALTER TABLE users ADD COLUMN device_fingerprint TEXT;
ALTER TABLE users ADD COLUMN registration_ip INET;
ALTER TABLE users ADD COLUMN email_verified BOOLEAN DEFAULT FALSE;
```

### 2. **Email Service Integration**
Replace console logging with real email service:
```typescript
// Using SendGrid example
import sgMail from '@sendgrid/mail';

export async function sendVerificationEmail(email: string, code: string) {
  const msg = {
    to: email,
    from: 'noreply@yourdomain.com',
    subject: 'Verify your AutoFlow account',
    html: `Your verification code is: <strong>${code}</strong>`
  };
  
  await sgMail.send(msg);
}
```

### 3. **Enhanced Fingerprinting**
Add more sophisticated device tracking:
```typescript
// Additional fingerprinting data
const fingerprint = {
  // ... existing data ...
  plugins: navigator.plugins.length,
  hardwareConcurrency: navigator.hardwareConcurrency,
  deviceMemory: navigator.deviceMemory,
  colorDepth: screen.colorDepth,
  touchSupport: 'ontouchstart' in window
};
```

### 4. **Credit Card Verification**
Add optional credit card verification for free accounts:
```typescript
interface User {
  // ... existing fields ...
  payment_method_verified?: boolean;
  stripe_customer_id?: string;
}
```

### 5. **Phone Number Verification**
Implement SMS verification as additional security layer:
```typescript
// Using Twilio example
import twilio from 'twilio';

export async function sendSMSVerification(phone: string, code: string) {
  const client = twilio(accountSid, authToken);
  
  await client.messages.create({
    body: `Your AutoFlow verification code is: ${code}`,
    from: '+1234567890',
    to: phone
  });
}
```

## 📈 **Monitoring & Analytics**

### Key Metrics to Track
- **Registration success rate** (should be ~85-95%)
- **Verification completion rate** (should be ~70-80%)
- **Blocked registration attempts** (trending down over time)
- **False positive rate** (legitimate users blocked)

### Alerting Rules
```typescript
// Example alerting thresholds
const ALERT_THRESHOLDS = {
  blocked_registrations_per_hour: 10,
  high_severity_events_per_day: 5,
  verification_failure_rate: 0.5, // 50%
  suspicious_ip_activity: 5 // attempts per IP
};
```

## 🔍 **Testing Anti-Abuse Measures**

### Test Scenarios
1. **Multiple registrations from same IP**
2. **Disposable email domains**
3. **Rapid registration attempts**
4. **Same device, different browsers**
5. **VPN/proxy usage patterns**

### Test Accounts
```typescript
// Demo accounts for testing
const testAccounts = [
  { email: 'test@tempmail.org', shouldBlock: true },
  { email: 'legitimate@gmail.com', shouldBlock: false },
  { email: 'abuse@10minutemail.com', shouldBlock: true }
];
```

## 🛠️ **Configuration Options**

### Rate Limiting Settings
```typescript
const RATE_LIMITS = {
  registrations_per_ip_per_hour: 3,
  registrations_per_email_per_day: 1,
  verification_attempts_per_email: 5,
  cleanup_interval_hours: 24
};
```

### Security Thresholds
```typescript
const SECURITY_THRESHOLDS = {
  max_accounts_per_ip: 2,
  device_fingerprint_match_threshold: 0.95,
  verification_code_expiry_minutes: 15,
  suspicious_pattern_score: 75 // out of 100
};
```

## 📝 **Legal Considerations**

### Terms of Service Updates
Ensure your ToS includes:
- Prohibition of multiple accounts per person
- Right to terminate accounts for abuse
- Email verification requirements
- Data collection for security purposes

### Privacy Policy Updates
Document collection of:
- IP addresses for security
- Device fingerprinting data
- Registration attempt logs
- Email verification data

## 🎯 **Success Metrics**

### Key Performance Indicators
- **Abuse reduction**: 90%+ reduction in trial abuse
- **User experience**: <5% false positive rate
- **Conversion rate**: Minimal impact on legitimate signups
- **Support load**: Reduced abuse-related support tickets

### Expected Outcomes
- Legitimate users: Smooth registration with one extra verification step
- Abusive users: Blocked at multiple checkpoints
- Business impact: Protected revenue and fair resource usage

---

## 🚀 **Quick Implementation Checklist**

- [x] Email verification system
- [x] Rate limiting by IP and email  
- [x] Device fingerprinting
- [x] Disposable email detection
- [x] Admin security dashboard
- [x] Suspicious pattern detection
- [ ] Credit card verification (optional)
- [ ] Phone number verification (optional)
- [ ] Production email service integration
- [ ] Database persistence
- [ ] Monitoring and alerting

This comprehensive anti-abuse system provides multiple layers of protection while maintaining a good user experience for legitimate users. 