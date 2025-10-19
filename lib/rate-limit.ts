/**
 * Rate limiting utility for API routes
 * Prevents abuse and controls API costs
 */

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

// In-memory store (use Redis in production for multi-instance deployments)
const rateLimitStore = new Map<string, RateLimitEntry>();

// Cleanup old entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  Array.from(rateLimitStore.entries()).forEach(([key, entry]) => {
    if (entry.resetTime < now) {
      rateLimitStore.delete(key);
    }
  });
}, 5 * 60 * 1000);

export interface RateLimitConfig {
  /**
   * Maximum number of requests allowed in the time window
   */
  maxRequests: number;
  
  /**
   * Time window in milliseconds
   */
  windowMs: number;
  
  /**
   * Optional: Get identifier from request (defaults to IP)
   */
  keyGenerator?: (identifier: string) => string;
}

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}

/**
 * Check if a request should be rate limited
 * @param identifier - Unique identifier (usually IP address)
 * @param config - Rate limit configuration
 * @returns Rate limit result with success status and headers
 */
export function checkRateLimit(
  identifier: string,
  config: RateLimitConfig
): RateLimitResult {
  const key = config.keyGenerator ? config.keyGenerator(identifier) : identifier;
  const now = Date.now();
  
  let entry = rateLimitStore.get(key);
  
  // Create new entry or reset if window expired
  if (!entry || entry.resetTime < now) {
    entry = {
      count: 0,
      resetTime: now + config.windowMs,
    };
    rateLimitStore.set(key, entry);
  }
  
  // Increment counter
  entry.count++;
  
  // Check if limit exceeded
  const success = entry.count <= config.maxRequests;
  const remaining = Math.max(0, config.maxRequests - entry.count);
  
  return {
    success,
    limit: config.maxRequests,
    remaining,
    reset: entry.resetTime,
  };
}

/**
 * Get client identifier from request
 * Checks various headers for real IP (handles proxies/CDNs)
 */
export function getClientIdentifier(request: Request): string {
  const headers = request.headers;
  
  // Check common proxy headers
  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  
  const realIp = headers.get('x-real-ip');
  if (realIp) {
    return realIp;
  }
  
  const cfConnectingIp = headers.get('cf-connecting-ip');
  if (cfConnectingIp) {
    return cfConnectingIp;
  }
  
  // Fallback to a default (shouldn't happen in production)
  return 'unknown';
}

/**
 * Default rate limit configurations for different tiers
 */
export const RATE_LIMITS = {
  // Free tier: 5 requests per day
  FREE: {
    maxRequests: 5,
    windowMs: 24 * 60 * 60 * 1000, // 24 hours (1 day)
  },
  
  // Authenticated: 100 requests per hour
  AUTHENTICATED: {
    maxRequests: 100,
    windowMs: 60 * 60 * 1000, // 1 hour
  },
  
  // Premium: 500 requests per hour
  PREMIUM: {
    maxRequests: 500,
    windowMs: 60 * 60 * 1000, // 1 hour
  },
  
  // Strict: For sensitive endpoints (5 per minute)
  STRICT: {
    maxRequests: 5,
    windowMs: 60 * 1000, // 1 minute
  },
} as const;

