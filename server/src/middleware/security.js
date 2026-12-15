// Lightweight security headers and auth rate limiter with zero extra dependencies.

export function securityHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
}

/**
 * Creates a simple sliding-window rate limiter keyed by client IP.
 * Intended for authentication endpoints to throttle brute-force attempts.
 */
export function createRateLimiter({ windowMs = 15 * 60 * 1000, max = 30 } = {}) {
  const hits = new Map();

  function limiter(req, res, next) {
    const now = Date.now();
    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    const recent = (hits.get(key) || []).filter((ts) => now - ts < windowMs);

    if (recent.length >= max) {
      const retryAfterSec = Math.ceil((recent[0] + windowMs - now) / 1000);
      res.setHeader('Retry-After', String(Math.max(1, retryAfterSec)));
      return res.status(429).json({
        message: 'Too many authentication attempts. Please try again shortly.',
      });
    }

    recent.push(now);
    hits.set(key, recent);

    // Opportunistic cleanup so the map stays bounded.
    if (hits.size > 1000) {
      for (const [k, timestamps] of hits) {
        if (timestamps.every((ts) => now - ts >= windowMs)) hits.delete(k);
      }
    }

    next();
  }

  limiter.reset = () => hits.clear();
  return limiter;
}
