// ==============================================================================
// Public Routes
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// ==============================================================================

import express from 'express';
import { adminStore } from '../controllers/adminController.js';
import { ordersStore } from '../controllers/buyerController.js';
import { tasksStore } from '../controllers/freelancerController.js';

const router = express.Router();

// Public CMS Settings
router.get('/settings', (req, res) => {
  return res.status(200).json({
    success: true,
    settings: adminStore.cmsSettings
  });
});

// Public Platform Rates
router.get('/rates', (req, res) => {
  return res.status(200).json({
    success: true,
    rates: ordersStore.rates.filter(r => r.is_active)
  });
});

// Public Live Tasks Preview for Landing Page
router.get('/live-tasks', (req, res) => {
  const active = tasksStore.tasks.filter(t => t.status === 'active').slice(0, 6);
  return res.status(200).json({
    success: true,
    tasks: active
  });
});

export default router;
