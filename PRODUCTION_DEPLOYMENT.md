# AutoFlow Production Deployment Guide

## 🚨 CRITICAL SECURITY SETUP COMPLETE

✅ **Database Integration**: Real database connections implemented  
✅ **Security**: SQL injection protection with prepared statements  
✅ **Performance**: Connection pooling and transaction support  
✅ **Usage Tracking**: Persistent statistics instead of random data  
✅ **Anti-Abuse**: Rate limiting and device fingerprinting  

### 1. Database Security Configuration

**NEVER use the default database credentials in production!**

Create a dedicated MySQL user:
```sql
CREATE USER 'autoflow_user'@'%' IDENTIFIED BY 'your_secure_password_here';
GRANT ALL PRIVILEGES ON autoflow.* TO 'autoflow_user'@'%';
FLUSH PRIVILEGES;
```

### 2. Required Environment Variables

Create a `.env.production` file with these **REQUIRED** variables:

```bash
# Database Configuration (REQUIRED)
DB_HOST=your_mysql_host
DB_PORT=3306
DB_USER=autoflow_user
DB_PASSWORD=your_secure_password_here
DB_NAME=autoflow

# Application Security (REQUIRED)
NODE_ENV=production
NEXTAUTH_URL=https://yourdomain.com
NEXTAUTH_SECRET=your_nextauth_secret_here
JWT_SECRET=your_jwt_secret_here

# Email Configuration (REQUIRED)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password
FROM_EMAIL=noreply@yourdomain.com

# Optional: SSL Configuration (Recommended)
DB_SSL=true
DB_SSL_CA=path/to/ca-cert.pem
DB_SSL_CERT=path/to/client-cert.pem
DB_SSL_KEY=path/to/client-key.pem
```

## 🚀 Deployment Steps

### 1. Database Setup
```bash
# Run database migration (creates all tables and data)
npm run db:migrate

# Verify database health
npm run db:health
```

### 2. Application Deployment
```bash
# Full production deployment
npm run production:deploy

# Or step-by-step:
npm run build
npm start
```

### 3. Verify Deployment
```bash
# Run all production tests
npm run production:test
```

## 📊 Usage Tracking (NEW!)

The application now uses **real database tracking** instead of random data:

### What's Fixed:
- ✅ **Invoice counts are persistent** (no more random numbers)
- ✅ **Client totals are accurate** (actual database counts)
- ✅ **Usage limits are enforced** (real subscription checking)
- ✅ **Monthly tracking** (separate limits per month)
- ✅ **Async loading** (better performance)

### How It Works:
```typescript
// Real usage tracking
await trackUsage(userId, 'invoice', 1); // When creating invoice
await trackUsage(userId, 'client', 1);  // When adding client
await trackUsage(userId, 'email_sent', 1); // When sending email
await trackUsage(userId, 'ai_request', 1); // When using AI

// Real usage retrieval
const limits = getSubscriptionLimits(user);
const stats = await limits.getUsageStats(); // Now async!
```

## 🛡️ Security Features Implemented

### SQL Injection Protection ✅
- All queries use prepared statements (`connection.execute(sql, params)`)
- No dynamic SQL construction
- Input sanitization on all user data
- Parameterized queries throughout

### Connection Security ✅
- Connection pooling for performance (10 max connections)
- Automatic connection recovery
- SSL support for encrypted connections
- Timeout protection (60 seconds)

### Anti-Abuse Protection ✅
- Rate limiting on registration/login
- Device fingerprinting tracking  
- IP-based blocking capability
- Email domain filtering
- Abuse tracking table with indexes

### Data Integrity ✅
- Transaction support for consistent updates
- Foreign key constraints
- Unique constraints on critical fields
- Proper charset (utf8mb4) for emoji support

## 🔧 Performance Optimizations

- **Connection Pooling**: Reuses database connections
- **Async Loading**: Dashboard loads usage data separately
- **Efficient Indexes**: On frequently queried columns
- **Query Optimization**: Uses JOIN instead of multiple queries
- **Caching Strategy**: Usage data cached during session

## 📈 Monitoring

Key metrics to monitor in production:

1. **Database Connections**: Monitor pool usage
2. **Query Performance**: Watch for slow queries
3. **Usage Tracking**: Verify data consistency
4. **Error Rates**: Database connection failures

## 🚨 Common Issues & Solutions

### Random Data Still Showing
**Solution**: Clear browser cache and restart application
```bash
# Force refresh database data
npm run db:migrate
# Restart application
npm run production:deploy
```

### Database Connection Fails
**Solution**: Check credentials and connectivity
```bash
# Test database health
npm run db:health
# Check environment variables
cat .env.production
```

### Performance Issues
**Solution**: Check database queries and indexes
```bash
# Monitor slow queries in MySQL
SHOW PROCESSLIST;
# Check query performance
EXPLAIN SELECT ...;
```

## 📦 New Database Tables

- **`user_usage`**: Monthly usage tracking per user
- **`subscription_limits`**: Configurable limits per tier
- **`abuse_tracking`**: Security monitoring
- **`payment_transactions`**: Payment processing logs

## 🔄 Migration Notes

If upgrading from the old random data system:

1. **Backup existing data** (migration script does this automatically)
2. **Run migration**: `npm run db:migrate`
3. **Test thoroughly**: `npm run production:test`
4. **Monitor dashboard**: Verify usage numbers are realistic

## ✅ Production Readiness Checklist

- [ ] **Database password is strong and unique**
- [ ] **All secrets are in environment variables**
- [ ] **SSL enabled for database connections**
- [ ] **Health check passes**: `npm run db:health`
- [ ] **Migration completed**: `npm run db:migrate`
- [ ] **Usage tracking verified**: Dashboard shows real numbers
- [ ] **Performance tested**: Queries under 1000ms
- [ ] **Security tested**: No SQL injection vulnerabilities

## 📞 Support

**If random data persists after migration:**
1. Check that `DB_PASSWORD` is set in environment
2. Verify database connection with `npm run db:health`
3. Clear browser storage and restart application
4. Check browser console for database errors

**For other deployment issues:**
1. Review application logs for specific errors
2. Verify all environment variables are set correctly
3. Test database connection independently
4. Check this deployment guide again

## 🎉 Success Indicators

Your deployment is successful when:
- ✅ Dashboard shows consistent usage numbers across refreshes
- ✅ Subscription limits are enforced properly
- ✅ Usage tracking increments when actions are performed
- ✅ Database health check passes all tests
- ✅ No more random invoice/client counts

**Remember: NEVER commit sensitive environment variables to git!** 