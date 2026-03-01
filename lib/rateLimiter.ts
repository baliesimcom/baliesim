// Simple rate limiting for API endpoints
// Using in-memory storage (Note: For production with multiple servers, use Redis or similar)

interface RateLimitEntry {
    count: number;
    resetTime: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

export interface RateLimitConfig {
    maxAttempts: number;
    windowMs: number;
}

/**
 * Check if the request should be rate limited
 * @param identifier - Unique identifier (usually IP address)
 * @param config - Rate limit configuration
 * @returns Object with blocked status and retry time
 */
export function checkRateLimit(identifier: string, config: RateLimitConfig) {
    const now = Date.now();
    const entry = rateLimitStore.get(identifier);

    if (!entry) {
        // First request - create entry
        const resetTime = now + config.windowMs;
        rateLimitStore.set(identifier, {
            count: 1,
            resetTime
        });
        return { blocked: false, remainingAttempts: config.maxAttempts - 1, resetTime };
    }

    // Check if the window has reset
    if (now > entry.resetTime) {
        // Reset the counter
        const resetTime = now + config.windowMs;
        rateLimitStore.set(identifier, {
            count: 1,
            resetTime
        });
        return { blocked: false, remainingAttempts: config.maxAttempts - 1, resetTime };
    }

    // Check if limit exceeded
    if (entry.count >= config.maxAttempts) {
        const retryAfter = Math.max(0, entry.resetTime - now);
        return {
            blocked: true,
            remainingAttempts: 0,
            retryAfter,
            retryAfterSeconds: Math.ceil(retryAfter / 1000),
            retryAfterMinutes: Math.ceil(retryAfter / (60 * 1000)),
            resetTime: entry.resetTime
        };
    }

    // Increment counter
    entry.count++;
    rateLimitStore.set(identifier, entry);

    const remainingAttempts = config.maxAttempts - entry.count;
    return {
        blocked: false,
        remainingAttempts,
        retryAfter: 0,
        resetTime: entry.resetTime
    };
}

/**
 * Clean up old entries (call periodically)
 */
export function cleanupRateLimitStore() {
    const now = Date.now();
    const threshold = now - (60 * 60 * 1000); // 1 hour ago

    for (const [key, entry] of rateLimitStore.entries()) {
        if (entry.resetTime < threshold) {
            rateLimitStore.delete(key);
        }
    }
}

/**
 * Get client IP address from request
 */
export function getClientIP(request: Request): string {
    const forwarded = request.headers.get('x-forwarded-for');
    const realIP = forwarded ? forwarded.split(',')[0]?.trim() : 'unknown';
    return realIP;
}

// Auto-cleanup every 5 minutes
if (typeof setInterval !== 'undefined') {
    setInterval(cleanupRateLimitStore, 5 * 60 * 1000);
}
