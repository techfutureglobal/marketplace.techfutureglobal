// ==============================================================================
// Auth Routes
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// ==============================================================================

import express from 'express';
import {
  registerBuyer,
  registerFreelancer,
  login,
  getMe,
  updateProfile,
  requestBuyerPasswordResetOtp,
  verifyOtpAndResetPassword,
  getMyNotifications,
  markMyNotificationRead,
  markAllMyNotificationsRead
} from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/register/buyer', authLimiter, registerBuyer);
router.post('/register/freelancer', authLimiter, registerFreelancer);
router.post('/login', authLimiter, login);
router.post('/forgot-password/request-otp', authLimiter, requestBuyerPasswordResetOtp);
router.post('/forgot-password/reset', authLimiter, verifyOtpAndResetPassword);
router.get('/me', authenticate, getMe);
router.put('/profile', authenticate, updateProfile);
router.get('/notifications', authenticate, getMyNotifications);
router.put('/notifications/read-all', authenticate, markAllMyNotificationsRead);
router.put('/notifications/:id/read', authenticate, markMyNotificationRead);

export default router;
