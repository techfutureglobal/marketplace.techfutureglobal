// ==============================================================================
// Auth Routes
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// ==============================================================================

import express from 'express';
import { registerBuyer, registerFreelancer, login, getMe, updateProfile } from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/register/buyer', authLimiter, registerBuyer);
router.post('/register/freelancer', authLimiter, registerFreelancer);
router.post('/login', authLimiter, login);
router.get('/me', authenticate, getMe);
router.put('/profile', authenticate, updateProfile);

export default router;
