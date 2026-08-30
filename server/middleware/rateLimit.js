// Lightweight in-memory rate-limiter for security hardening on sensitive auth/assistant routes.

const requests = new Map();

function rateLimiter(options = {}) {
  const windowMs = options.windowMs || 15 * 60 * 1000; // 15 minutes default
  const max = options.max || 100; // 100 requests per window

  return (req, res, next) => {
    const ip = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown_ip';
    const now = Date.now();

    if (!requests.has(ip)) {
      requests.set(ip, []);
    }

    const timestamps = requests.get(ip).filter(ts => now - ts < windowMs);
    timestamps.push(now);
    requests.set(ip, timestamps);

    if (timestamps.length > max) {
      return res.status(429).json({
        error: 'Too many requests from this device. Please wait a few minutes before trying again.'
      });
    }

    next();
  };
}

module.exports = { rateLimiter };
