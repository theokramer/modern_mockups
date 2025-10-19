# Quick Start Guide - Production Deployment

## ⚡ 5-Minute Deploy

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
```bash
cp env.example .env.local
# Edit .env.local and add your ANTHROPIC_API_KEY
```

### 3. Test Locally
```bash
npm run build
npm run start
# Visit http://localhost:3000
```

### 4. Deploy to Vercel
```bash
npm i -g vercel
vercel
```

### 5. Add Environment Variable
In Vercel dashboard:
- Project Settings → Environment Variables
- Add: `ANTHROPIC_API_KEY` = your_key_here
- Redeploy

## ✅ You're Live!

---

## 🔒 Security Status

Your app is now protected with:

- ✅ **Rate Limiting**: 10 requests/hour per IP
- ✅ **Input Validation**: Injection attack protection
- ✅ **Security Headers**: Full suite enabled
- ✅ **Request Limits**: 50KB max payload
- ✅ **Safe Errors**: No information leakage

---

## 📊 Monitoring

### Health Check
```bash
curl https://your-app.vercel.app/api/health
```

### Set Up Alerts

1. **Uptime Monitoring**
   - Use: UptimeRobot or Pingdom (free)
   - Monitor: `https://your-app.vercel.app/api/health`

2. **Cost Alerts**
   - Go to: https://console.anthropic.com/
   - Settings → Billing → Add alerts at $50, $100

### Check Security Headers
```bash
curl -I https://your-app.vercel.app/
# Should see: X-Frame-Options, CSP, HSTS, etc.
```

---

## 💰 Cost Estimation

**Current Setup:**
- Rate limit: 10 requests/hour/IP
- Max usage: ~7,200 requests/month
- Cost per request: $0.01-0.03
- **Estimated monthly cost: $72-216**

**To reduce costs:**
- Lower rate limit (edit `/lib/rate-limit.ts`)
- Add authentication (track users)
- Implement caching (save repeated requests)

---

## 🐛 Troubleshooting

### Environment Variable Not Set
**Error:** "API key not configured"
**Fix:** Add `ANTHROPIC_API_KEY` in Vercel dashboard, redeploy

### Rate Limited
**Error:** 429 Too Many Requests
**Fix:** Wait 1 hour or adjust rate limit in `/lib/rate-limit.ts`

### Build Fails
**Error:** TypeScript errors
**Fix:** 
```bash
npm run type-check
# Fix any errors shown
```

### CORS Errors
**Fix:** Already configured in `next.config.js`

---

## 🎯 Next Steps (Optional)

### Recommended Additions

1. **Error Tracking** (highly recommended)
   ```bash
   npm install @sentry/nextjs
   npx @sentry/wizard@latest -i nextjs
   ```

2. **Analytics** (understand usage)
   ```bash
   npm install @vercel/analytics
   ```

3. **Authentication** (for public launch)
   ```bash
   npm install @clerk/nextjs
   # or
   npm install next-auth
   ```

---

## 📖 Documentation

- **Full deployment guide:** [PRODUCTION_CHECKLIST.md](PRODUCTION_CHECKLIST.md)
- **Security details:** [SECURITY_IMPROVEMENTS.md](SECURITY_IMPROVEMENTS.md)
- **Security documentation:** [SECURITY.md](SECURITY.md)
- **Main README:** [README.md](README.md)

---

## ✅ Launch Checklist

- [ ] Dependencies installed (`npm install`)
- [ ] Environment variables configured (`.env.local`)
- [ ] Local build succeeds (`npm run build`)
- [ ] Deployed to Vercel
- [ ] Environment variable added in Vercel
- [ ] App accessible online
- [ ] Health check returns 200 (`/api/health`)
- [ ] Rate limiting tested (try 15 requests)
- [ ] Security headers verified (`curl -I`)
- [ ] Anthropic billing alerts configured
- [ ] Uptime monitoring configured

---

## 🆘 Emergency

**If costs spike unexpectedly:**
1. Go to https://console.anthropic.com/
2. Settings → API Keys → Disable key
3. Investigate the issue
4. Re-enable when resolved

**If app goes down:**
1. Check Vercel dashboard for errors
2. Check environment variables still set
3. Redeploy if needed
4. Check health endpoint

---

## 📞 Support

For detailed information, see:
- [PRODUCTION_CHECKLIST.md](PRODUCTION_CHECKLIST.md) - Complete guide
- [SECURITY.md](SECURITY.md) - Security documentation
- [SECURITY_IMPROVEMENTS.md](SECURITY_IMPROVEMENTS.md) - What was implemented

---

**Status:** ✅ Ready to Deploy  
**Security Level:** Production Ready  
**Estimated Setup Time:** 5-10 minutes

Happy deploying! 🚀

