// ==============================================================================
// Public Routes
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// ==============================================================================

import express from 'express';
import { adminStore } from '../controllers/adminController.js';
import { ordersStore } from '../controllers/buyerController.js';
import { tasksStore } from '../controllers/freelancerController.js';
import { supabase } from '../config/db.js';
import { DB_TABLES } from '../../src/config/dbFields.js';
import { scanUrlWithVirusTotal } from '../config/urlScanner.js';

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

// Public Live Tasks Preview for Landing Page (Primary Supabase DB)
router.get('/live-tasks', async (req, res) => {
  try {
    const { data: dbTasks, error } = await supabase
      .from(DB_TABLES.PROMOTION_TASKS)
      .select('*')
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(6);

    const active = !error && dbTasks
      ? dbTasks
      : tasksStore.tasks.filter(t => t.status === 'active').slice(0, 6);

    return res.status(200).json({
      success: true,
      tasks: active
    });
  } catch (err) {
    return res.status(200).json({
      success: true,
      tasks: []
    });
  }
});

// Public URL Safety Check (VirusTotal API v3)
router.post('/scan-url', async (req, res) => {
  try {
    const { url } = req.body;
    if (!url || !String(url).trim()) {
      return res.status(400).json({ success: false, safe: false, message: 'URL is required.' });
    }

    const result = await scanUrlWithVirusTotal(String(url).trim());
    return res.status(200).json({
      success: true,
      ...result,
      message: result.safe
        ? 'Link is Safe'
        : (result.reason || 'Link is Unsafe')
    });
  } catch (err) {
    return res.status(200).json({
      success: true,
      safe: false,
      message: 'Invalid URL format.'
    });
  }
});

export default router;
