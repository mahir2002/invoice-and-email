# Main Website Integration Guide

This guide explains how to integrate AutoFlow as a sub-application of your main website with seamless authentication.

## Overview

AutoFlow now supports receiving JWT tokens from your main website, allowing users to authenticate on your main site and seamlessly access AutoFlow without additional login.

## How It Works

1. User logs into your main website
2. Main website generates a JWT token containing user information
3. Main website redirects to AutoFlow with the token as a URL parameter
4. AutoFlow validates the token and extracts user information
5. User can now use AutoFlow with their real identity

## Implementation Steps

### 1. Environment Variables

Add these to your `.env.local` file:

```env
# Your AutoFlow JWT secret (for internal tokens)
JWT_SECRET="your-autoflow-jwt-secret-here"

# Your main website's JWT secret (to verify external tokens)
MAIN_WEBSITE_JWT_SECRET="your-main-website-jwt-secret-here"
```

**Important**: Both applications should use the same secret for `MAIN_WEBSITE_JWT_SECRET`.

### 2. JWT Token Format

Your main website should generate JWT tokens with this payload structure:

```javascript
{
  // Required fields
  "id": 123,              // User ID (number or string)
  "email": "user@example.com",
  
  // Optional but recommended fields
  "name": "John Doe",     // Full name
  "role": "user",         // user|manager|admin
  
  // Alternative field names (AutoFlow will try these if standard fields don't exist)
  "user_id": 123,         // Alternative to "id"
  "sub": 123,             // JWT standard subject field
  "full_name": "John Doe", // Alternative to "name"
  "displayName": "John Doe", // Alternative to "name"
  "user_role": "admin"    // Alternative to "role"
}
```

### 3. Token Generation (Main Website)

Here's example code for your main website to generate and redirect with tokens:

#### Node.js/Express Example:

```javascript
const jwt = require('jsonwebtoken');

// After successful login on your main website
function redirectToAutoFlow(user, req, res) {
  const token = jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    },
    process.env.MAIN_WEBSITE_JWT_SECRET, // Same secret as AutoFlow's MAIN_WEBSITE_JWT_SECRET
    { expiresIn: '24h' }
  );
  
  const autoflowUrl = `${process.env.AUTOFLOW_URL}?token=${token}`;
  res.redirect(autoflowUrl);
}
```

#### PHP Example:

```php
use Firebase\JWT\JWT;
use Firebase\JWT\Key;

function redirectToAutoFlow($user) {
    $payload = [
        'id' => $user['id'],
        'email' => $user['email'],
        'name' => $user['name'],
        'role' => $user['role'],
        'exp' => time() + (24 * 60 * 60) // 24 hours
    ];
    
    $token = JWT::encode($payload, $_ENV['MAIN_WEBSITE_JWT_SECRET'], 'HS256');
    $autoflowUrl = $_ENV['AUTOFLOW_URL'] . '?token=' . $token;
    
    header('Location: ' . $autoflowUrl);
    exit();
}
```

#### Python/Django Example:

```python
import jwt
from django.conf import settings
from django.redirect import redirect

def redirect_to_autoflow(user):
    payload = {
        'id': user.id,
        'email': user.email,
        'name': user.get_full_name(),
        'role': user.role,
        'exp': timezone.now() + timedelta(hours=24)
    }
    
    token = jwt.encode(payload, settings.MAIN_WEBSITE_JWT_SECRET, algorithm='HS256')
    autoflow_url = f"{settings.AUTOFLOW_URL}?token={token}"
    
    return redirect(autoflow_url)
```

### 4. URL Structure

Direct users to AutoFlow with this URL format:

```
https://your-autoflow-domain.com/?token=JWT_TOKEN_HERE
```

Or to specific pages:

```
https://your-autoflow-domain.com/dashboard?token=JWT_TOKEN_HERE
```

## Testing

### 1. Use the Auth Test Page

Visit `/auth-test` on your AutoFlow instance to see current authentication status and test token validation.

### 2. Manual Testing

You can manually test with a JWT token by:

1. Generate a test token using your main website's secret
2. Visit: `http://localhost:3000/auth-test?token=YOUR_TEST_TOKEN`
3. Check if the user information is correctly displayed

### 3. Token Validation

The system will:
- Extract the token from URL parameters
- Store it in a secure HTTP-only cookie
- Redirect to a clean URL (without token parameter)
- Validate the token on each request
- Use real user data throughout the application

## Security Considerations

1. **HTTPS Only**: Always use HTTPS in production to protect tokens in transit
2. **Token Expiration**: Set reasonable expiration times (24 hours recommended)
3. **Secret Management**: Keep JWT secrets secure and never commit them to version control
4. **Token Scope**: Only include necessary user information in tokens

## Fallback Behavior

If no valid token is provided or token validation fails:
- AutoFlow will fall back to a demo user with limited permissions
- All features will still work, but with mock data
- This ensures the application is always functional

## Troubleshooting

### Common Issues:

1. **"Invalid token" errors**: Check that both applications use the same JWT secret
2. **User data not showing**: Verify the token payload includes required fields (`id`, `email`)
3. **Token not persisting**: Check cookie settings and ensure HTTPS in production

### Debug Steps:

1. Visit `/auth-test` to see current authentication status
2. Check browser developer tools for cookie presence
3. Verify JWT token payload using jwt.io
4. Check server logs for token validation errors

## Example Integration Flow

1. **Main Website Login Page**:
   ```html
   <form action="/login" method="POST">
     <input type="email" name="email" required>
     <input type="password" name="password" required>
     <button type="submit">Login</button>
   </form>
   <a href="/redirect-to-autoflow">Access AutoFlow →</a>
   ```

2. **Main Website Handler**:
   ```javascript
   app.post('/redirect-to-autoflow', authenticateUser, (req, res) => {
     const token = generateJWTToken(req.user);
     res.redirect(`${AUTOFLOW_URL}?token=${token}`);
   });
   ```

3. **User Experience**:
   - User clicks "Access AutoFlow" on main website
   - Gets redirected to AutoFlow with their identity
   - Can immediately use all AutoFlow features with their real data

This integration provides a seamless single sign-on experience between your main website and AutoFlow! 