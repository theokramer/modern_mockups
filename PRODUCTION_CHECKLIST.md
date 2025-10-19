# Production Deployment Checklist

This document provides a comprehensive checklist for deploying the AI Mockup Generator to production.

## 🔒 Security Implementation Status

### ✅ Implemented Security Features

- [x] **Rate Limiting**: 10 requests per hour per IP (configurable)
- [x] **Input Validation**: All inputs validated and sanitized
- [x] **Request Size Limits**: 50KB maximum payload size
- [x] **API Response Validation**: Runtime type checking for AI responses
- [x] **Security Headers**: Full suite of security headers implemented
- [x] **Environment Validation**: Validates required env vars on startup
- [x] **Error Handling**: Safe error messages without information leakage
- [x] **Prompt Injection Protection**: Basic detection of malicious prompts

### Security Headers Enabled

```
✓ X-Frame-Options: SAMEORIGIN
✓ X-Content-Type-Options: nosniff
✓ X-XSS-Protection: 1; mode=block
✓ Strict-Transport-Security: HTTPS enforcement
✓ Content-Security-Policy: Restricts resource loading
✓ Referrer-Policy: Privacy protection
✓ Permissions-Policy: Blocks unnecessary browser features
```

---

## 📋 Pre-Deployment Checklist

### 1. Environment Variables

Create a `.env.local` file (or configure in your hosting platform):

```bash
# Required
ANTHROPIC_API_KEY=sk-ant-api03-...  # Your Anthropic API key

# Optional (defaults shown)
NODE_ENV=production
```

**Verify your API key:**
```bash
# API key should start with 'sk-ant-'
echo $ANTHROPIC_API_KEY
```

### 2. Dependencies

Update all dependencies to latest stable versions:

```bash
npm install
```

### 3. Build & Test

```bash
# Type check
npm run type-check

# Lint
npm run lint

# Build for production
npm run build

# Test production build locally
npm run start
```

### 4. Rate Limiting Configuration

Edit `/lib/rate-limit.ts` to adjust rate limits for your use case:

```typescript
export const RATE_LIMITS = {
  FREE: {
    maxRequests: 10,        // Adjust this
    windowMs: 60 * 60 * 1000, // 1 hour
  },
  // Add more tiers as needed
};
```

**Recommended tiers:**
- Free/Anonymous: 10-20 requests/hour
- Authenticated: 100-200 requests/hour
- Premium: 500-1000 requests/hour

---

## 🚀 Deployment Platforms

### Vercel (Recommended)

Vercel is the easiest deployment option for Next.js apps.

**Steps:**

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Deploy**
   ```bash
   vercel
   ```

3. **Set Environment Variables**
   ```bash
   vercel env add ANTHROPIC_API_KEY
   # Paste your API key when prompted
   ```

4. **Deploy to Production**
   ```bash
   vercel --prod
   ```

**Vercel Dashboard Configuration:**
- Go to your project settings
- Environment Variables → Add `ANTHROPIC_API_KEY`
- General → Node.js Version → 18.x or higher

### Other Platforms

<details>
<summary>AWS (EC2, ECS, or Lambda)</summary>

1. Build the app: `npm run build`
2. Set environment variable: `ANTHROPIC_API_KEY`
3. Run with PM2: `pm2 start npm --name "mockup-gen" -- start`
4. Configure nginx reverse proxy
5. Set up SSL certificate (Let's Encrypt)

</details>

<details>
<summary>Docker</summary>

Create `Dockerfile`:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t mockup-generator .
docker run -p 3000:3000 -e ANTHROPIC_API_KEY=your_key mockup-generator
```

</details>

<details>
<summary>Railway, Render, or Fly.io</summary>

1. Connect your GitHub repository
2. Set build command: `npm run build`
3. Set start command: `npm start`
4. Add environment variable: `ANTHROPIC_API_KEY`
5. Deploy

</details>

---

## 🛡️ Post-Deployment Security

### 1. HTTPS/SSL

**Required:** Your app MUST be served over HTTPS in production.

- Vercel: Automatic SSL
- Other platforms: Use Let's Encrypt or your provider's SSL

### 2. Rate Limiting in Production

**For multi-instance deployments**, replace the in-memory rate limiter with Redis:

```bash
npm install ioredis
```

Update `/lib/rate-limit.ts`:
```typescript
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);
// Implement Redis-based rate limiting
```

### 3. Monitor API Costs

**Important:** Set up billing alerts in your Anthropic dashboard to avoid unexpected costs.

1. Go to https://console.anthropic.com/
2. Settings → Billing → Set up alerts
3. Recommended: Set alert at $50, $100, $200

**Cost estimation:**
- Each mockup generation ≈ $0.01-0.03
- 1000 requests ≈ $10-30
- With 10 req/hour limit: Max ~7,200 requests/month ≈ $72-216/month

### 4. Error Tracking (Recommended)

Add error tracking to catch issues in production:

**Option A: Sentry (Recommended)**
```bash
npm install @sentry/nextjs
npx @sentry/wizard@latest -i nextjs
```

**Option B: LogRocket**
```bash
npm install logrocket
```

### 5. Analytics (Optional)

Track usage and user behavior:

**Option A: Vercel Analytics**
```bash
npm install @vercel/analytics
```

Add to `app/layout.tsx`:
```typescript
import { Analytics } from '@vercel/analytics/react';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
```

**Option B: Google Analytics, Plausible, or PostHog**

---

## 🔐 Authentication (Phase 2)

Your app currently has NO authentication. Anyone with the URL can use it.

### Options for Adding Auth:

#### Option 1: NextAuth.js (Most Popular)
```bash
npm install next-auth
```

#### Option 2: Clerk (Easiest)
```bash
npm install @clerk/nextjs
```

#### Option 3: Auth0, Supabase Auth, or Firebase Auth

### Protecting API Routes

After adding auth, update `/app/api/generate-mockup/route.ts`:

```typescript
import { getServerSession } from "next-auth";

export async function POST(request: NextRequest) {
  // Check authentication
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }
  
  // Use session.user.email as rate limit key instead of IP
  const rateLimitResult = checkRateLimit(
    session.user.email,
    RATE_LIMITS.AUTHENTICATED
  );
  
  // ... rest of handler
}
```

---

## 📊 Monitoring & Observability

### Required Monitoring

1. **Uptime Monitoring**
   - Use: UptimeRobot, Pingdom, or Better Stack
   - Monitor: `https://yourdomain.com/api/health`

2. **Error Rate**
   - Track 4xx and 5xx responses
   - Alert on error rate > 5%

3. **Response Times**
   - AI generation takes 2-5 seconds
   - Alert if p95 > 10 seconds

4. **API Cost Tracking**
   - Check Anthropic dashboard daily
   - Set up billing alerts

### Create Health Check Endpoint

Create `/app/api/health/route.ts`:

```typescript
import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
}
```

---

## 🔧 Performance Optimization

### 1. Caching (Optional)

Cache identical prompts to save API costs:

```bash
npm install @vercel/kv
```

Update API route:
```typescript
import { kv } from '@vercel/kv';

// Before calling Anthropic API
const cacheKey = `mockup:${hash(validatedPrompt)}`;
const cached = await kv.get(cacheKey);
if (cached) {
  return NextResponse.json({ layout: cached });
}

// After getting response
await kv.set(cacheKey, layout, { ex: 3600 }); // Cache for 1 hour
```

### 2. Image Optimization

The iPhone frame image is optimized, but you can further optimize:

```bash
npm install sharp
```

### 3. Bundle Size

Check bundle size:
```bash
npm run build
# Look for "First Load JS"
```

Target: < 200KB for main bundle

---

## 🐛 Troubleshooting

### Issue: Rate limiting not working across instances

**Solution:** Use Redis instead of in-memory storage (see above)

### Issue: High API costs

**Solutions:**
1. Lower rate limits
2. Implement caching
3. Add authentication to reduce anonymous abuse
4. Monitor Anthropic dashboard

### Issue: CORS errors

**Solution:** Add CORS headers in `next.config.js`:
```javascript
async headers() {
  return [
    {
      source: '/api/:path*',
      headers: [
        { key: 'Access-Control-Allow-Origin', value: 'https://yourdomain.com' },
        { key: 'Access-Control-Allow-Methods', value: 'POST, OPTIONS' },
        { key: 'Access-Control-Allow-Headers', value: 'Content-Type' },
      ],
    },
  ];
}
```

### Issue: Environment variables not loading

**Vercel:** Check Project Settings → Environment Variables
**Others:** Ensure `.env.local` is in project root (not in `/app`)

---

## 📈 Scaling Considerations

### Current Limits
- Single instance can handle ~100 concurrent users
- Rate limited to 10 requests/hour/IP (adjustable)
- No database required (stateless)

### When to Scale
- **1000+ daily users**: Add Redis for rate limiting
- **High costs**: Implement caching layer
- **Need analytics**: Add database for usage tracking
- **Enterprise use**: Implement user accounts and subscriptions

---

## ✅ Production Launch Checklist

Before going live:

- [ ] Environment variables configured
- [ ] Build passes without errors
- [ ] HTTPS/SSL certificate active
- [ ] Rate limiting tested
- [ ] Error tracking configured (Sentry/LogRocket)
- [ ] Uptime monitoring configured
- [ ] Anthropic billing alerts set
- [ ] Domain configured correctly
- [ ] Health check endpoint working
- [ ] Security headers verified (use securityheaders.com)
- [ ] Test in production environment
- [ ] Backup plan documented
- [ ] Support email/contact configured

---

## 🆘 Support & Maintenance

### Regular Maintenance Tasks

**Weekly:**
- [ ] Check error rates in Sentry
- [ ] Review Anthropic API costs
- [ ] Check uptime monitoring

**Monthly:**
- [ ] Update dependencies (`npm update`)
- [ ] Review rate limit effectiveness
- [ ] Analyze usage patterns
- [ ] Security patch check

**Quarterly:**
- [ ] Full security audit
- [ ] Performance optimization review
- [ ] Cost optimization analysis

---

## 🔗 Useful Resources

- [Next.js Deployment Docs](https://nextjs.org/docs/deployment)
- [Anthropic API Docs](https://docs.anthropic.com/)
- [Vercel Security Best Practices](https://vercel.com/docs/security)
- [OWASP Security Guidelines](https://owasp.org/www-project-top-ten/)

---

## 📞 Emergency Contacts

**If API costs spike unexpectedly:**
1. Go to Anthropic console: https://console.anthropic.com/
2. Settings → API Keys → Revoke/Disable key
3. Investigate cause before re-enabling

**If site is down:**
1. Check hosting provider status
2. Check environment variables
3. Review error logs
4. Rollback to previous deployment if needed

---

**Last Updated:** October 19, 2025
**Version:** 1.0.0

