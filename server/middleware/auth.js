// ==============================================================================
// Authentication & Role-Based Access Control Middleware
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Manages JWT sessions, user status checks, role boundaries, and admin 2FA verification.
// ==============================================================================

import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'super_secure_jwt_marketplace_secret_key_bangladesh_2026_983742';

/**
 * Verify JWT Token and attach user payload to request
 */
export const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please sign in to continue.'
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    if (decoded.status === 'suspended') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended. Please contact customer support.'
      });
    }

    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Your session has expired or is invalid. Please sign in again.'
    });
  }
};

/**
 * Optional JWT verification: attaches req.user when a valid Bearer token is present,
 * without blocking unauthenticated public visitors.
 */
export const optionalAuthenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);
      if (decoded && decoded.status !== 'suspended') {
        req.user = decoded;
      }
    }
  } catch (err) {
    // Ignore invalid/expired optional token for public job listing
  }
  next();
};

/**
 * Role-Based Access Control Guard
 * @param {string[]} allowedRoles
 */
export const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You do not have permission to view this resource.'
      });
    }

    // Admin 2FA enforcement
    if (req.user.role === 'admin' && req.user.two_factor_required && !req.user.two_factor_verified) {
      return res.status(403).json({
        success: false,
        require_2fa: true,
        message: 'Two-Factor Authentication (2FA) verification is required.'
      });
    }

    next();
  };
};
