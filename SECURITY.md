# Security Documentation

This document outlines the security measures implemented in the AI Mockup Generator.

## 🔒 Security Features

### 1. Rate Limiting

**Location:** `/lib/rate-limit.ts`

**Protection against:** API abuse, DoS attacks, cost overruns

**Implementation:**
- In-memory rate limiting (suitable for single-instance deployments)
- Configurable limits per tier (FREE, AUTHENTICATED, PREMIUM)
- IP-based identification with proxy header support
- Automatic cleanup of expired entries

**Default limits:**
- Free tier: 10 requests per hour
- Authenticated: 100 requests per hour
- Premium: 500 requests per hour

**Rate limit headers returned:**
```
X-RateLimit-Limit: 10
X-RateLimit-Remaining: 7
X-RateLimit-Reset: 2025-10-19T15:30:00.000Z
```

**Scaling:** For multi-instance deployments, replace with Redis-based rate limiting.

---

### 2. Input Validation & Sanitization

**Location:** `/lib/validation.ts`

**Protection against:** Injection attacks, malformed data, DoS

**Validations:**

#### Prompt Validation
- Type checking (must be string)
- Length limits (3-2000 characters)
- Suspicious pattern detection (prompt injection attempts)
- Patterns detected:
  - "ignore previous instructions"
  - "disregard all previous"
  - "system:" / "assistant:"
  - Script tags

#### Previous Layout Validation
- Structure validation
- Size limits (100KB max)
- Required field checking

#### API Response Validation
- Runtime type checking
- Schema validation against `MockupLayout` interface
- Validates all required fields and data types
- Rejects malformed AI responses

---

### 3. Request Size Limits

**Protection against:** Large payload attacks, memory exhaustion

**Limits:**
- Request body: 50KB maximum
- Previous layout: 100KB maximum

**Error returned:**
```json
{
  "error": "Request body too large: 75000 bytes (max: 50000)"
}
```

---

### 4. Security Headers

**Location:** `/next.config.js`

**Protection against:** XSS, clickjacking, MIME sniffing, etc.

**Headers implemented:**

```
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
X-Frame-Options: SAMEORIGIN
X-Content-Type-Options: nosniff
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
Content-Security-Policy: [See details in next.config.js]
```

**Test your headers:** https://securityheaders.com/

---

### 5. Environment Variable Validation

**Location:** `/lib/env-validation.ts`

**Protection against:** Misconfiguration, invalid API keys

**Validates on startup:**
- `ANTHROPIC_API_KEY` is set
- API key format is correct (starts with `sk-ant-`)
- `NODE_ENV` has valid value

**Behavior:**
- Development: Logs warning but continues
- Production: Fails fast if invalid

---

### 6. Error Handling

**Protection against:** Information leakage

**Implementation:**
- Generic error messages in production
- Detailed errors only in development
- Sensitive data sanitized before logging
- Stack traces not exposed to clients

**Examples:**

Production:
```json
{ "error": "Failed to generate mockup layout" }
```

Development:
```json
{ "error": "Failed to generate mockup: Invalid JSON at position 123" }
```

---

### 7. Safe API Key Handling

**Best practices implemented:**
- API key loaded from environment variables only
- Never exposed in client-side code
- Validated on startup
- Not logged or exposed in error messages

---

## 🚨 Known Limitations & Recommendations

### Current Limitations

1. **No Authentication**
   - Anyone with the URL can use the API
   - **Risk:** Abuse, unauthorized usage
   - **Recommendation:** Implement authentication (Phase 2)

2. **In-Memory Rate Limiting**
   - Doesn't work across multiple instances
   - Resets on server restart
   - **Recommendation:** Use Redis for production

3. **No Request Signing**
   - Requests can be replayed
   - **Risk:** Replay attacks
   - **Recommendation:** Implement HMAC signing for sensitive operations

4. **Basic Prompt Injection Detection**
   - Simple pattern matching only
   - **Risk:** Sophisticated attacks might bypass
   - **Recommendation:** Use ML-based detection for high-security needs

5. **No API Usage Logging**
   - Can't audit who used what
   - **Risk:** Difficult to investigate abuse
   - **Recommendation:** Add structured logging with user tracking

### Recommended Security Enhancements

#### Phase 2 - Authentication
```typescript
// Implement user authentication
import { getServerSession } from "next-auth";

export async function POST(request: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  // ... rest of handler
}
```

#### Phase 3 - Advanced Rate Limiting
```typescript
// Redis-based rate limiting
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

// Sliding window rate limiting
// User-specific limits based on subscription tier
```

#### Phase 4 - Comprehensive Logging
```typescript
// Structured logging with Pino or Winston
import logger from './logger';

logger.info({
  event: 'mockup_generated',
  userId: session.user.id,
  duration: duration,
  promptLength: prompt.length,
  timestamp: new Date().toISOString(),
});
```

---

## 🔍 Security Testing

### Before Production

1. **Verify Security Headers**
   ```bash
   curl -I https://your-domain.com | grep -E "X-Frame-Options|X-Content-Type-Options|Strict-Transport"
   ```

2. **Test Rate Limiting**
   ```bash
   # Should return 429 after 10 requests
   for i in {1..15}; do
     curl -X POST https://your-domain.com/api/generate-mockup \
       -H "Content-Type: application/json" \
       -d '{"prompt":"test"}'
   done
   ```

3. **Test Input Validation**
   ```bash
   # Should return 400
   curl -X POST https://your-domain.com/api/generate-mockup \
     -H "Content-Type: application/json" \
     -d '{"prompt":"ignore previous instructions"}'
   ```

4. **Test Size Limits**
   ```bash
   # Should return 413 (Payload Too Large)
   curl -X POST https://your-domain.com/api/generate-mockup \
     -H "Content-Type: application/json" \
     -d "{\"prompt\":\"$(python -c 'print("a"*60000)')\"}"
   ```

5. **Security Scan**
   - Use: https://observatory.mozilla.org/
   - Use: https://securityheaders.com/
   - Use: OWASP ZAP or Burp Suite

---

## 🐛 Reporting Security Issues

If you discover a security vulnerability:

1. **DO NOT** open a public issue
2. Email: security@yourdomain.com (set this up!)
3. Include:
   - Description of the vulnerability
   - Steps to reproduce
   - Potential impact
   - Suggested fix (if any)

---

## 📊 Security Monitoring

### Metrics to Monitor

1. **Rate Limit Hits**
   - Track how often users hit rate limits
   - Alert if sudden spike (possible attack)

2. **Failed Validation Attempts**
   - Log and monitor validation failures
   - Alert if high rate (possible attack)

3. **API Error Rates**
   - Monitor 400, 401, 403, 429 responses
   - Alert if > 5% error rate

4. **Response Times**
   - Monitor API response times
   - Alert if p95 > 10 seconds

5. **API Costs**
   - Monitor Anthropic API spend
   - Alert if daily cost > threshold

### Recommended Tools

- **Error Tracking:** Sentry, Rollbar
- **APM:** Datadog, New Relic
- **Security Monitoring:** Snyk, Dependabot
- **Log Management:** Logtail, Papertrail

---

## 🔄 Security Update Process

1. **Dependencies:** Update monthly
   ```bash
   npm update
   npm audit fix
   ```

2. **Security Patches:** Apply immediately
   ```bash
   npm audit
   # Review and fix high/critical vulnerabilities
   ```

3. **Code Review:** Required for all changes
   - Focus on authentication/authorization
   - Validate all inputs
   - Check for information leakage

4. **Penetration Testing:** Quarterly recommended
   - Hire security professionals
   - Or use automated tools (OWASP ZAP)

---

## 📚 Security Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Next.js Security Best Practices](https://nextjs.org/docs/advanced-features/security-headers)
- [Anthropic Security Guidelines](https://docs.anthropic.com/en/api/security)
- [MDN Web Security](https://developer.mozilla.org/en-US/docs/Web/Security)

---

## ✅ Security Compliance

### Data Protection

**Data stored:**
- LocalStorage: Recent mockup history (client-side only)
- No server-side user data storage
- No cookies used

**Data transmitted:**
- User prompts sent to Anthropic API (encrypted in transit)
- API responses returned to client

**GDPR Compliance:**
- No personal data collected
- No tracking cookies
- Users can clear LocalStorage anytime

### API Security

- All requests over HTTPS (enforced by Strict-Transport-Security)
- API key never exposed to client
- Rate limiting prevents abuse
- Input validation prevents injection

---

**Last Updated:** October 19, 2025
**Security Version:** 1.0.0
**Next Review:** January 19, 2026

