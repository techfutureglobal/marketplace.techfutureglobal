// ==============================================================================
// Wallet & Withdrawal Routes
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// ==============================================================================

import express from 'express';
import { getWalletSummary, requestWithdrawal } from '../controllers/walletController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.get('/summary', authenticate, getWalletSummary);
router.post('/withdraw', authenticate, requestWithdrawal);

export default router;
