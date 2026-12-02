// ==============================================================================
// Buyer Routes
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// ==============================================================================

import express from 'express';
import { createOrder, submitPayment, getMyOrders, getMyPayments, getRates, getPaymentMethods } from '../controllers/buyerController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/rates', getRates);
router.get('/payment-methods', getPaymentMethods);

// Buyer Protected Routes
router.post('/orders', authenticate, requireRole('buyer', 'admin'), createOrder);
router.post('/payments', authenticate, requireRole('buyer', 'admin'), submitPayment);
router.get('/orders', authenticate, requireRole('buyer', 'admin'), getMyOrders);
router.get('/payments', authenticate, requireRole('buyer', 'admin'), getMyPayments);

export default router;
