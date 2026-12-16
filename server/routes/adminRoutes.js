// ==============================================================================
// Admin Routes (100% English UI Backend)
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// ==============================================================================

import express from 'express';
import { 
  getAdminOverview, 
  getAllUsers, 
  updateUserStatus, 
  getAllPayments, 
  verifyPayment, 
  getAllProofs, 
  verifyProof, 
  getAllWithdrawals, 
  processWithdrawal, 
  updateRate, 
  updatePaymentMethod, 
  getCmsSettings, 
  updateCmsSettings, 
  getAuditLogs,
  getRankTiers,
  updateRankTier,
  createRankTier,
  updateUserRank,
  adjustUserBalance,
  getOrdersAndTasks,
  moderateTask,
  getAdminLeaderboard,
  toggleLeaderboardExclusion,
  getFinancialAuditTrail
} from '../controllers/adminController.js';
import { getReconciliationReport, exportReportCsv } from '../controllers/reconciliationController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Enforce Admin Authentication on all admin endpoints
router.use(authenticate, requireRole('admin'));

router.get('/overview', getAdminOverview);
router.get('/users', getAllUsers);
router.put('/users/:userId/status', updateUserStatus);

router.get('/payments', getAllPayments);
router.put('/payments/:paymentId/verify', verifyPayment);

router.get('/proofs', getAllProofs);
router.put('/proofs/:proofId/verify', verifyProof);

router.get('/withdrawals', getAllWithdrawals);
router.put('/withdrawals/:withdrawalId/process', processWithdrawal);

router.put('/rates/:rateId', updateRate);
router.put('/payment-methods/:code', updatePaymentMethod);

router.get('/ranks', getRankTiers);
router.post('/ranks', createRankTier);
router.put('/ranks/:level', updateRankTier);
router.put('/users/:userId/rank', updateUserRank);
router.post('/users/:userId/balance', adjustUserBalance);

router.get('/monitoring', getOrdersAndTasks);
router.put('/tasks/:taskId/moderate', moderateTask);

router.get('/leaderboard', getAdminLeaderboard);
router.put('/leaderboard/:userId/exclude', toggleLeaderboardExclusion);

router.get('/financial-audit', getFinancialAuditTrail);
router.get('/settings', getCmsSettings);
router.put('/settings', updateCmsSettings);

router.get('/audit-logs', getAuditLogs);
router.get('/reconciliation', getReconciliationReport);
router.get('/export/:type', exportReportCsv);

export default router;
