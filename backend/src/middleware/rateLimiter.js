let rateLimitStore = new Map();

export function resetRateLimiter() {
  rateLimitStore = new Map();
}

export function rateLimiter(req, res, next) {
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const windowMs = 60 * 1000;
  const maxRequests = 10;

  const entry = rateLimitStore.get(ip) || { count: 0, windowStart: now };

  if (now - entry.windowStart > windowMs) {
    entry.count = 0;
    entry.windowStart = now;
  }

  entry.count += 1;
  rateLimitStore.set(ip, entry);

  if (entry.count > maxRequests) {
    return res.status(429).json({
      ok: false,
      error: 'Rate limit exceeded. Try again in a minute.',
      lines: [],
    });
  }

  next();
}