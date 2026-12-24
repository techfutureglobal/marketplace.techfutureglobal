// ==============================================================================
// API Rate Limiting & Anti-Brute-Force Middleware
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// ==============================================================================

import rateLimit from 'express-rate-limit';

export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 3000, // High threshold for realtime polling across dashboards
  skip: (req) => ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.ip),
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again after 15 minutes.'
  }
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20, // Limit login/register attempts to 20 per 15 minutes
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.'
  }
});

export const taskClaimLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10, // Max 10 task claims per minute per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'You are claiming tasks too quickly. Please wait a moment.'
  }
});
