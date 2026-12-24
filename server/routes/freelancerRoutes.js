// ==============================================================================
// Freelancer Routes
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// ==============================================================================

import express from 'express';
import { getAvailableJobs, claimJob, submitProof, appealRejectedProof, postPromotionTask, getMyTasks, getEarningsAndLeaderboard } from '../controllers/freelancerController.js';
import { authenticate, optionalAuthenticate, requireRole } from '../middleware/auth.js';
import { taskClaimLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.get('/jobs', optionalAuthenticate, getAvailableJobs);

// Freelancer Protected Routes
router.post('/jobs/claim', authenticate, requireRole('freelancer', 'admin'), taskClaimLimiter, claimJob);
router.post('/jobs/submit-proof', authenticate, requireRole('freelancer', 'admin'), submitProof);
router.post('/jobs/appeal', authenticate, requireRole('freelancer', 'admin'), appealRejectedProof);
router.post('/tasks/post-promo', authenticate, requireRole('freelancer', 'admin'), postPromotionTask);
router.get('/my-tasks', authenticate, requireRole('freelancer', 'admin'), getMyTasks);
router.get('/earnings-summary', authenticate, requireRole('freelancer', 'admin'), getEarningsAndLeaderboard);

export default router;
