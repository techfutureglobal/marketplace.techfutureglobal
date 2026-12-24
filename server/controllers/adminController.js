// ==============================================================================
// Centralized Admin Control Engine (100% English UI Backend)
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Manages User Roles, Payment Auditing, Proof Approvals, Payouts, Rates & CMS Settings.
// ==============================================================================

import { v4 as uuidv4 } from 'uuid';
import { memoryStore } from './authController.js';
import { ordersStore } from './buyerController.js';
import { tasksStore } from './freelancerController.js';
import { walletStore } from './walletController.js';
import { deleteFromB2 } from '../config/storage.js';
import { rankStore, resolveFreelancerTier } from '../config/rankEngine.js';
import { supabase } from '../config/db.js';
import { DB_TABLES } from '../../src/config/dbFields.js';
import { processProofDecision } from '../config/proofEngine.js';
import { checkAndEscalateOverdueProofs, createNotification, notifyAllFreelancers } from '../config/notificationHelper.js';

export const adminStore = {
  cmsSettings: {
    site_name: 'MicroJob BD',
    site_tagline: 'The Premier Social Promotion & Micro Task Marketplace in Bangladesh',
    hero_headline: 'Grow Your Audience & Earn Daily with Real Micro Tasks',
    hero_subheadline: 'Connect directly with thousands of verified Bangladeshi freelancers. Boost Facebook, YouTube, TikTok, and WhatsApp engagement seamlessly.',
    announcement_notice: 'Welcome to MicroJob BD! Freelancers receive a complimentary ৳100 Promotion Balance upon signup.',
    freelancer_signup_bonus: '100.00',
    freelancer_compulsory_contribution: '500.00',
    withdrawal_contribution_percent: '10.00',
    min_withdrawal_amount: '200.00',
    contact_email: 'support@techfutureglobal.com',
    contact_phone: '+880 1844-288015',
    brand_primary_color: '#0f766e',
    brand_accent_color: '#0284c7'
  },
  auditLogs: [
    {
      id: 'audit-001',
      table_name: 'settings',
      record_id: 'CMS-GLOBAL',
      action: 'INITIALIZE',
      admin_username: 'system',
      details: 'Platform initialized with default rates and gateway configurations',
      ip_address: '127.0.0.1',
      created_at: new Date().toISOString()
    }
  ]
};

/**
 * Get Admin Dashboard Overview Statistics
 */
export const getAdminOverview = (req, res) => {
  const totalUsers = memoryStore.users.length;
  const buyersCount = memoryStore.users.filter(u => u.role === 'buyer').length;
  const freelancersCount = memoryStore.users.filter(u => u.role === 'freelancer').length;

  const totalOrders = ordersStore.orders.length;
  const pendingPayments = ordersStore.payments.filter(p => p.status === 'pending').length;
  const totalVolumeBDT = ordersStore.payments
    .filter(p => p.status === 'approved')
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const pendingProofs = tasksStore.proofs.filter(p => p.status === 'pending').length;
  const pendingWithdrawals = walletStore.withdrawals.filter(w => w.status === 'pending').length;
  const totalPaidOutBDT = walletStore.withdrawals
    .filter(w => w.status === 'approved')
    .reduce((sum, w) => sum + Number(w.net_payout), 0);

  const totalContributionsRetainedBDT = walletStore.withdrawals
    .filter(w => w.status === 'approved')
    .reduce((sum, w) => sum + Number(w.contribution_amount), 0);

  return res.status(200).json({
    success: true,
    stats: {
      total_users: totalUsers,
      total_buyers: buyersCount,
      total_freelancers: freelancersCount,
      total_orders: totalOrders,
      pending_payments: pendingPayments,
      total_volume_bdt: totalVolumeBDT.toFixed(2),
      pending_proofs: pendingProofs,
      pending_withdrawals: pendingWithdrawals,
      total_paid_out_bdt: totalPaidOutBDT.toFixed(2),
      total_contributions_retained_bdt: totalContributionsRetainedBDT.toFixed(2)
    }
  });
};

/**
 * Get All Registered Users
 */
export const getAllUsers = (req, res) => {
  const { role, status } = req.query;
  let list = memoryStore.users.map(u => ({
    id: u.id,
    username: u.username,
    email: u.email,
    phone: u.phone,
    role: u.role,
    status: u.status,
    payout_method: u.payout_method,
    payout_account_number: u.payout_account_number,
    referral_code: u.referral_code,
    created_at: u.created_at,
    wallet: memoryStore.wallets[u.id] || null,
    profile: memoryStore.profiles[u.id] || null
  }));

  if (role && role !== 'all') list = list.filter(u => u.role === role);
  if (status && status !== 'all') list = list.filter(u => u.status === status);

  return res.status(200).json({ success: true, users: list });
};

/**
 * Update User Status (Suspend, Flag, Activate)
 */
export const updateUserStatus = (req, res) => {
  const { userId } = req.params;
  const { status } = req.body;

  if (!['active', 'suspended', 'flagged'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status value.' });
  }

  const user = memoryStore.users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  const oldStatus = user.status;
  user.status = status;

  adminStore.auditLogs.unshift({
    id: uuidv4(),
    table_name: 'users',
    record_id: userId,
    action: 'STATUS_CHANGE',
    admin_username: req.user.username,
    details: `Changed status from ${oldStatus} to ${status} for user ${user.username}`,
    ip_address: req.ip || '127.0.0.1',
    created_at: new Date().toISOString()
  });

  return res.status(200).json({
    success: true,
    message: `User ${user.username} status updated to ${status}.`,
    user
  });
};

/**
 * Get All Payments for Verification (Primary Supabase DB + Memory Fallback)
 */
export const getAllPayments = async (req, res, next) => {
  try {
    const { data: dbPayments, error: dbErr } = await supabase
      .from(DB_TABLES.ORDER_PAYMENTS)
      .select('*')
      .order('created_at', { ascending: false });

    const { data: dbOrders } = await supabase
      .from(DB_TABLES.BUYER_ORDERS)
      .select('id, order_code');

    const rawPayments = !dbErr && dbPayments ? dbPayments : ordersStore.payments;
    const enriched = rawPayments.map(p => {
      const ord = (dbOrders || ordersStore.orders).find(o => o.id === p.order_id);
      return {
        ...p,
        order_code: p.order_code || ord?.order_code || ''
      };
    });

    return res.status(200).json({
      success: true,
      payments: enriched
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Verify Order Payment (Approve or Reject)
 */
export const verifyPayment = async (req, res, next) => {
  try {
    const { paymentId } = req.params;
    const { action, admin_notes } = req.body; // 'approve' | 'reject'

    let payment = ordersStore.payments.find(p => p.id === paymentId);
    if (!payment) {
      const { data: dbPay } = await supabase
        .from(DB_TABLES.ORDER_PAYMENTS)
        .select('*')
        .eq('id', paymentId)
        .maybeSingle();
      if (dbPay) {
        payment = dbPay;
        ordersStore.payments.unshift(dbPay);
      }
    }
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found.' });
    }

    if (payment.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Payment has already been ${payment.status}.`
      });
    }

    let order = ordersStore.orders.find(o => o.id === payment.order_id);
    if (!order) {
      const { data: dbOrd } = await supabase
        .from(DB_TABLES.BUYER_ORDERS)
        .select('*')
        .eq('id', payment.order_id)
        .maybeSingle();
      if (dbOrd) {
        order = dbOrd;
        ordersStore.orders.unshift(dbOrd);
      }
    }

    if (action === 'approve') {
      const verifiedAt = new Date().toISOString();
      const adminNotes = admin_notes || `Payment verified by ${req.user.username} against mobile wallet.`;

      const { error: payUpdErr } = await supabase
        .from(DB_TABLES.ORDER_PAYMENTS)
        .update({
          status: 'approved',
          verified_at: verifiedAt,
          admin_notes: adminNotes
        })
        .eq('id', paymentId);

      if (payUpdErr) {
        console.error('[DB order_payments update error]', payUpdErr.message);
        return res.status(500).json({
          success: false,
          message: 'Unable to update payment status in database.'
        });
      }

      payment.status = 'approved';
      payment.verified_by = req.user.id;
      payment.verified_at = verifiedAt;
      payment.admin_notes = adminNotes;

      if (order) {
        order.status = 'active';
        await supabase
          .from(DB_TABLES.BUYER_ORDERS)
          .update({ status: 'active', updated_at: new Date().toISOString() })
          .eq('id', order.id);

        // Auto-spawn promotion task in marketplace for freelancers if not already created
        const { data: existingTask } = await supabase
          .from(DB_TABLES.PROMOTION_TASKS)
          .select('id')
          .eq('order_id', order.id)
          .maybeSingle();

        if (!existingTask) {
          const rate = ordersStore.rates.find(
            r => r.platform.toLowerCase() === order.platform.toLowerCase() &&
                 r.task_type.toLowerCase() === order.task_type.toLowerCase()
          );
          const freelancerReward = rate ? Number(rate.freelancer_reward) : 1.00;

          const dbTaskRow = {
            id: uuidv4(),
            task_code: 'TSK-' + Math.floor(100000 + Math.random() * 900000),
            order_id: order.id,
            creator_id: order.buyer_id,
            creator_type: 'buyer',
            platform: order.platform,
            task_type: order.task_type,
            title: `${order.platform.toUpperCase()} - ${order.task_type}`,
            target_link: order.target_link,
            reward_per_task: freelancerReward,
            total_quantity: order.quantity,
            claimed_quantity: 0,
            completed_quantity: 0,
            proof_type: 'screenshot',
            proof_instructions: 'Complete the requested social action on the target link and upload screenshot proof showing your account active.',
            deadline: new Date(Date.now() + 10 * 86400000).toISOString(),
            status: 'active',
            created_at: new Date().toISOString()
          };

          const { error: taskInsErr } = await supabase.from(DB_TABLES.PROMOTION_TASKS).insert([dbTaskRow]);
          if (taskInsErr) {
            console.error('[DB promotion_tasks insert error]', taskInsErr.message);
          } else {
            tasksStore.tasks.unshift({ ...dbTaskRow, image_url: order.image_url || '' });
          }
        }

        await createNotification({
          userId: order.buyer_id,
          title: `Job Activated [Job ID: #${order.order_code}]`,
          message: `[Job ID: #${order.order_code}] Your payment was verified by Admin and your ${order.platform.toUpperCase()} job is now live on the marketplace.`,
          link: '/buyer',
          type: 'job_activated'
        });

        await notifyAllFreelancers({
          title: `Live Job Available [Job ID: #${order.order_code}]`,
          message: `[Job ID: #${order.order_code}] ${order.platform.toUpperCase()} - ${order.task_type} is now active and ready to claim!`,
          link: '/freelancer',
          type: 'new_job'
        });
      }

      adminStore.auditLogs.unshift({
        id: uuidv4(),
        table_name: 'order_payments',
        record_id: paymentId,
        action: 'PAYMENT_APPROVE',
        admin_username: req.user.username,
        details: `Approved payment of ৳${payment.amount} (TrxID: ${payment.transaction_id}) for Order #${payment.order_code}. Task auto-published to marketplace.`,
        ip_address: req.ip || '127.0.0.1',
        created_at: new Date().toISOString()
      });

      return res.status(200).json({
        success: true,
        message: `Payment approved! Campaign activated on the marketplace.`,
        payment
      });
    } else if (action === 'reject') {
      payment.status = 'rejected';
      payment.admin_notes = admin_notes || 'Invalid transaction ID or payment not received.';
      await supabase
        .from(DB_TABLES.ORDER_PAYMENTS)
        .update({ status: 'rejected', admin_notes: payment.admin_notes })
        .eq('id', paymentId);
      if (order) {
        order.status = 'cancelled';
        await supabase
          .from(DB_TABLES.BUYER_ORDERS)
          .update({ status: 'cancelled', updated_at: new Date().toISOString() })
          .eq('id', order.id);
      }

      adminStore.auditLogs.unshift({
        id: uuidv4(),
        table_name: 'order_payments',
        record_id: paymentId,
        action: 'PAYMENT_REJECT',
        admin_username: req.user.username,
        details: `Rejected payment for Order #${payment.order_code}. Reason: ${payment.admin_notes}`,
        ip_address: req.ip || '127.0.0.1',
        created_at: new Date().toISOString()
      });

      return res.status(200).json({
        success: true,
        message: 'Payment rejected and order cancelled.',
        payment
      });
    }

    return res.status(400).json({ success: false, message: 'Invalid action specified.' });
  } catch (err) {
    next(err);
  }
};

/**
 * Get All Freelancer Task Proofs for Verification (Primary Supabase DB)
 */
export const getAllProofs = async (req, res, next) => {
  try {
    const { data: dbProofs, error: pErr } = await supabase
      .from(DB_TABLES.TASK_PROOFS)
      .select('*')
      .order('created_at', { ascending: false });

    const { data: dbTasks } = await supabase
      .from(DB_TABLES.PROMOTION_TASKS)
      .select('id, task_code, order_id, title, reward_per_task');

    const { data: dbOrders } = await supabase
      .from(DB_TABLES.BUYER_ORDERS)
      .select('id, order_code');

    const { data: dbUsers } = await supabase
      .from(DB_TABLES.USERS)
      .select('id, username');

    const rawProofs = !pErr && dbProofs ? dbProofs : tasksStore.proofs;
    await checkAndEscalateOverdueProofs(dbTasks || tasksStore.tasks, rawProofs);
    const enriched = rawProofs.map(p => {
      const task = (dbTasks || tasksStore.tasks).find(t => t.id === p.task_id);
      const order = task?.order_id
        ? (dbOrders || ordersStore.orders).find(o => o.id === task.order_id)
        : null;
      const usr = (dbUsers || memoryStore.users).find(u => u.id === p.freelancer_id);

      return {
        ...p,
        order_code: p.order_code || order?.order_code || task?.task_code || '',
        task_title: p.task_title || task?.title || 'Micro Job',
        freelancer_username: p.freelancer_username || usr?.username || 'Freelancer',
        reward_amount: p.reward_amount || task?.reward_per_task || 0
      };
    });

    return res.status(200).json({
      success: true,
      proofs: enriched
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Verify Task Proof (Admin Approve, Reject, or Undo/Redo)
 */
export const verifyProof = async (req, res, next) => {
  try {
    const { proofId } = req.params;
    const { action, feedback } = req.body; // 'approve' | 'reject' | 'undo'
    const result = await processProofDecision({
      proofId,
      action,
      feedback,
      actorUser: req.user,
      isBuyer: false,
      ip: req.ip || '127.0.0.1'
    });
    return res.status(result.status).json(result.body);
  } catch (err) {
    next(err);
  }
};

/**
 * Get All Withdrawals for Payout Processing
 */
export const getAllWithdrawals = (req, res) => {
  return res.status(200).json({
    success: true,
    withdrawals: walletStore.withdrawals
  });
};

/**
 * Process Withdrawal (Approve Payout or Reject)
 */
export const processWithdrawal = async (req, res, next) => {
  try {
    const { withdrawalId } = req.params;
    const { action, transaction_ref, admin_notes } = req.body; // 'approve' | 'reject'

    const withdrawal = walletStore.withdrawals.find(w => w.id === withdrawalId);
    if (!withdrawal) {
      return res.status(404).json({ success: false, message: 'Withdrawal record not found.' });
    }

    if (withdrawal.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Withdrawal has already been marked as ${withdrawal.status}.`
      });
    }

    const userId = withdrawal.user_id;
    const wallet = memoryStore.wallets[userId];

    if (action === 'approve') {
      withdrawal.status = 'approved';
      withdrawal.transaction_ref = transaction_ref || `TXN-PAYOUT-${Date.now()}`;
      withdrawal.admin_notes = admin_notes || 'Payout sent via mobile banking.';
      withdrawal.processed_at = new Date().toISOString();

      // Track compulsory promotion contribution paid
      if (memoryStore.profiles[userId]) {
        const prof = memoryStore.profiles[userId];
        prof.compulsory_contribution_paid = Number(
          (Number(prof.compulsory_contribution_paid || 0) + Number(withdrawal.contribution_amount)).toFixed(2)
        );
      }

      adminStore.auditLogs.unshift({
        id: uuidv4(),
        table_name: 'withdrawals',
        record_id: withdrawalId,
        action: 'PAYOUT_SENT',
        admin_username: req.user.username,
        details: `Approved payout of ৳${withdrawal.net_payout} to ${withdrawal.payment_method.toUpperCase()} (${withdrawal.account_number}). TrxRef: ${withdrawal.transaction_ref}`,
        ip_address: req.ip || '127.0.0.1',
        created_at: new Date().toISOString()
      });

      return res.status(200).json({
        success: true,
        message: `Withdrawal marked as approved and paid.`,
        withdrawal
      });
    } else if (action === 'reject') {
      withdrawal.status = 'rejected';
      withdrawal.admin_notes = admin_notes || 'Declined due to incorrect account number or account limit exceeded.';

      // Reversal Entry: Refund deducted amount back into user's withdrawable balance!
      if (wallet) {
        const beforeRefund = Number(wallet.withdrawable_balance || 0);
        wallet.withdrawable_balance = Number((beforeRefund + Number(withdrawal.requested_amount)).toFixed(2));
        if (wallet.available_balance !== undefined) {
          wallet.available_balance = Number((Number(wallet.available_balance) + Number(withdrawal.requested_amount)).toFixed(2));
        }

        const reversalTx = {
          id: uuidv4(),
          wallet_id: wallet.id || uuidv4(),
          user_id: userId,
          transaction_type: 'reversal',
          balance_type: 'withdrawable',
          amount: Number(withdrawal.requested_amount),
          fee: 0.00,
          balance_before: beforeRefund,
          balance_after: wallet.withdrawable_balance,
          reference_type: 'reversal',
          reference_id: withdrawal.withdrawal_code,
          idempotency_key: `REV-${withdrawal.id}`,
          description: `Reversal of rejected withdrawal #${withdrawal.withdrawal_code}. Refunded full ৳${withdrawal.requested_amount.toFixed(2)} to wallet.`,
          created_at: new Date().toISOString()
        };
        walletStore.transactions.unshift(reversalTx);
      }

      adminStore.auditLogs.unshift({
        id: uuidv4(),
        table_name: 'withdrawals',
        record_id: withdrawalId,
        action: 'PAYOUT_REJECTED',
        admin_username: req.user.username,
        details: `Rejected withdrawal #${withdrawal.withdrawal_code} and restored ৳${withdrawal.requested_amount} to user balance.`,
        ip_address: req.ip || '127.0.0.1',
        created_at: new Date().toISOString()
      });

      return res.status(200).json({
        success: true,
        message: 'Withdrawal rejected and funds restored to user balance via ledger reversal.',
        withdrawal
      });
    }

    return res.status(400).json({ success: false, message: 'Invalid action.' });
  } catch (err) {
    next(err);
  }
};

/**
 * Update Platform Rates
 */
export const updateRate = (req, res) => {
  const { rateId } = req.params;
  const { buyer_unit_price, freelancer_reward, min_quantity, max_quantity, is_active } = req.body;

  const rate = ordersStore.rates.find(r => r.id === rateId);
  if (!rate) {
    return res.status(404).json({ success: false, message: 'Rate not found.' });
  }

  if (buyer_unit_price !== undefined) rate.buyer_unit_price = Number(buyer_unit_price);
  if (freelancer_reward !== undefined) rate.freelancer_reward = Number(freelancer_reward);
  if (min_quantity !== undefined) rate.min_quantity = Number(min_quantity);
  if (max_quantity !== undefined) rate.max_quantity = Number(max_quantity);
  if (is_active !== undefined) rate.is_active = Boolean(is_active);

  return res.status(200).json({
    success: true,
    message: 'Rate configuration updated. Changes apply to newly created campaigns.',
    rate
  });
};

/**
 * Update Payment Gateway Setting
 */
export const updatePaymentMethod = (req, res) => {
  const { code } = req.params;
  const { account_number, account_type, instructions, is_active } = req.body;

  const method = ordersStore.paymentMethods.find(p => p.code.toLowerCase() === code.toLowerCase());
  if (!method) {
    return res.status(404).json({ success: false, message: 'Payment method not found.' });
  }

  if (account_number) method.account_number = account_number;
  if (account_type) method.account_type = account_type;
  if (instructions) method.instructions = instructions;
  if (is_active !== undefined) method.is_active = Boolean(is_active);

  return res.status(200).json({
    success: true,
    message: `Payment gateway ${method.name} updated successfully.`,
    payment_method: method
  });
};

/**
 * Get / Update CMS Settings
 */
export const getCmsSettings = (req, res) => {
  return res.status(200).json({
    success: true,
    settings: adminStore.cmsSettings
  });
};

export const updateCmsSettings = (req, res) => {
  const updates = req.body;
  Object.assign(adminStore.cmsSettings, updates);

  return res.status(200).json({
    success: true,
    message: 'CMS and website configuration updated successfully.',
    settings: adminStore.cmsSettings
  });
};

/**
 * Get System Audit Logs
 */
export const getAuditLogs = (req, res) => {
  return res.status(200).json({
    success: true,
    logs: adminStore.auditLogs
  });
};

/**
 * Get All Freelancer Rank Tiers & Daily Earning Caps
 */
export const getRankTiers = (req, res) => {
  const sorted = [...rankStore.tiers].sort((a, b) => a.level - b.level);
  const freelancers = memoryStore.users
    .filter(u => u.role === 'freelancer')
    .map(u => {
      const prof = memoryStore.profiles[u.id] || {};
      const activeTier = resolveFreelancerTier(prof);
      return {
        id: u.id,
        username: u.username,
        email: u.email,
        completed_tasks_count: prof.completed_tasks_count || 0,
        total_earned: prof.total_earned || 0,
        assigned_rank_level: prof.assigned_rank_level || null,
        effective_rank_level: activeTier.level,
        effective_rank_name: activeTier.name
      };
    });

  return res.status(200).json({
    success: true,
    ranks: sorted,
    freelancers
  });
};

/**
 * Update Rank Tier (Name, Daily Earning Cap, Reward Rate, Eligibility Criteria)
 */
export const updateRankTier = (req, res) => {
  const levelNum = parseInt(req.params.level, 10);
  const tier = rankStore.tiers.find(t => Number(t.level) === levelNum);

  if (!tier) {
    return res.status(404).json({ success: false, message: 'Rank tier not found.' });
  }

  const {
    name,
    daily_earning_cap,
    reward_rate_percent,
    min_completed_tasks,
    min_total_earned,
    min_rating
  } = req.body;

  if (name !== undefined && String(name).trim()) tier.name = String(name).trim();
  if (daily_earning_cap !== undefined) tier.daily_earning_cap = Math.max(0, Number(daily_earning_cap));
  if (reward_rate_percent !== undefined) tier.reward_rate_percent = Math.max(10, Number(reward_rate_percent));
  if (min_completed_tasks !== undefined) tier.min_completed_tasks = Math.max(0, parseInt(min_completed_tasks, 10) || 0);
  if (min_total_earned !== undefined) tier.min_total_earned = Math.max(0, Number(min_total_earned));
  if (min_rating !== undefined) tier.min_rating = Math.min(5, Math.max(0, Number(min_rating)));

  adminStore.auditLogs.unshift({
    id: uuidv4(),
    table_name: 'rank_tiers',
    record_id: String(tier.level),
    action: 'RANK_TIER_UPDATE',
    admin_username: req.user.username,
    details: `Updated ${tier.name}: Daily Cap ৳${tier.daily_earning_cap}, Reward Rate ${tier.reward_rate_percent}%, Min Tasks ${tier.min_completed_tasks}.`,
    ip_address: req.ip || '127.0.0.1',
    created_at: new Date().toISOString()
  });

  return res.status(200).json({
    success: true,
    message: `${tier.name} updated successfully.`,
    rank: tier
  });
};

/**
 * Create a New Rank Tier
 */
export const createRankTier = (req, res) => {
  const {
    level,
    name,
    daily_earning_cap,
    reward_rate_percent,
    min_completed_tasks,
    min_total_earned,
    min_rating
  } = req.body;

  const levelNum = parseInt(level, 10);
  if (!levelNum || !name || daily_earning_cap === undefined) {
    return res.status(400).json({
      success: false,
      message: 'Rank Level, Name, and Daily Earning Cap are required.'
    });
  }

  if (rankStore.tiers.some(t => Number(t.level) === levelNum)) {
    return res.status(409).json({
      success: false,
      message: `Rank Level ${levelNum} already exists.`
    });
  }

  const newTier = {
    level: levelNum,
    name: String(name).trim(),
    daily_earning_cap: Math.max(0, Number(daily_earning_cap)),
    reward_rate_percent: Math.max(10, Number(reward_rate_percent || 100)),
    min_completed_tasks: Math.max(0, parseInt(min_completed_tasks || '0', 10)),
    min_total_earned: Math.max(0, Number(min_total_earned || 0)),
    min_rating: Math.min(5, Math.max(0, Number(min_rating || 0)))
  };

  rankStore.tiers.push(newTier);

  return res.status(201).json({
    success: true,
    message: `${newTier.name} created successfully.`,
    rank: newTier
  });
};

/**
 * Manually Assign or Reset a Freelancer's Rank Level
 */
export const updateUserRank = (req, res) => {
  const { userId } = req.params;
  const { rank_level } = req.body; // null or number

  const user = memoryStore.users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  if (!memoryStore.profiles[userId]) {
    memoryStore.profiles[userId] = {
      completed_tasks_count: 0,
      pending_tasks_count: 0,
      total_earned: 0,
      rating: 5.0
    };
  }

  if (rank_level === null || rank_level === '' || rank_level === 'auto') {
    memoryStore.profiles[userId].assigned_rank_level = null;
  } else {
    memoryStore.profiles[userId].assigned_rank_level = parseInt(rank_level, 10);
  }

  const activeTier = resolveFreelancerTier(memoryStore.profiles[userId]);

  return res.status(200).json({
    success: true,
    message: `${user.username} is now on ${activeTier.name}.`,
    effective_rank: activeTier
  });
};

/**
 * Adjust User Wallet Balance (Credit or Debit Promotion / Withdrawable / Available / Pending)
 */
export const adjustUserBalance = (req, res) => {
  const { userId } = req.params;
  const { balance_type, operation, amount, reference_type, reason } = req.body;

  const numAmount = Number(parseFloat(amount).toFixed(2));
  if (isNaN(numAmount) || numAmount <= 0) {
    return res.status(400).json({ success: false, message: 'Amount must be a positive number.' });
  }

  const validBalances = ['promotion_balance', 'withdrawable_balance', 'available_balance', 'pending_balance'];
  if (!validBalances.includes(balance_type)) {
    return res.status(400).json({ success: false, message: 'Invalid balance type.' });
  }

  const user = memoryStore.users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  if (!memoryStore.wallets[userId]) {
    memoryStore.wallets[userId] = {
      id: uuidv4(),
      user_id: userId,
      promotion_balance: 0.00,
      pending_balance: 0.00,
      available_balance: 0.00,
      withdrawable_balance: 0.00,
      currency: 'BDT'
    };
  }

  const wallet = memoryStore.wallets[userId];
  const before = Number(wallet[balance_type] || 0);
  const isCredit = operation !== 'debit';

  if (!isCredit && before < numAmount) {
    return res.status(400).json({
      success: false,
      message: `Insufficient ${balance_type.replace('_', ' ')} (Current: ৳${before.toFixed(2)}).`
    });
  }

  const after = isCredit
    ? Number((before + numAmount).toFixed(2))
    : Number((before - numAmount).toFixed(2));

  wallet[balance_type] = after;
  if (balance_type === 'withdrawable_balance' && wallet.available_balance !== undefined) {
    wallet.available_balance = isCredit
      ? Number((Number(wallet.available_balance || 0) + numAmount).toFixed(2))
      : Math.max(0, Number((Number(wallet.available_balance || 0) - numAmount).toFixed(2)));
  }

  const txType = isCredit ? 'credit' : 'debit';
  const refType = reference_type || 'admin_adjustment';
  const tx = {
    id: uuidv4(),
    wallet_id: wallet.id || uuidv4(),
    user_id: userId,
    transaction_type: txType,
    balance_type: balance_type.replace('_balance', ''),
    amount: numAmount,
    fee: 0.00,
    balance_before: before,
    balance_after: after,
    reference_type: refType,
    reference_id: 'ADMIN-ADJ',
    idempotency_key: `ADJ-${userId}-${Date.now()}`,
    description: reason || `Admin ${txType} of ৳${numAmount.toFixed(2)} to ${balance_type.replace('_', ' ')}`,
    created_at: new Date().toISOString()
  };

  walletStore.transactions.unshift(tx);

  adminStore.auditLogs.unshift({
    id: uuidv4(),
    table_name: 'wallets',
    record_id: userId,
    action: isCredit ? 'BALANCE_CREDIT' : 'BALANCE_DEBIT',
    admin_username: req.user.username,
    details: `${isCredit ? 'Credited' : 'Debited'} ৳${numAmount.toFixed(2)} (${balance_type}) for ${user.username}. Reason: ${tx.description}`,
    ip_address: req.ip || '127.0.0.1',
    created_at: new Date().toISOString()
  });

  return res.status(200).json({
    success: true,
    message: `Balance updated (${isCredit ? '+' : '-'}৳${numAmount.toFixed(2)}) for ${user.username}.`,
    wallet
  });
};

/**
 * Get All Buyer Orders & Marketplace Tasks for Monitoring & Moderation (DB + Memory)
 */
export const getOrdersAndTasks = async (req, res, next) => {
  try {
    const { data: dbOrders, error: oErr } = await supabase
      .from(DB_TABLES.BUYER_ORDERS)
      .select('*')
      .order('created_at', { ascending: false });

    const { data: dbTasks, error: tErr } = await supabase
      .from(DB_TABLES.PROMOTION_TASKS)
      .select('*')
      .order('created_at', { ascending: false });

    const { data: dbUsers } = await supabase
      .from(DB_TABLES.USERS)
      .select('id, username');

    const userLookup = (dbUsers && dbUsers.length > 0) ? dbUsers : memoryStore.users;

    const ordersMap = new Map();
    [...(ordersStore.orders || []), ...(!oErr && dbOrders ? dbOrders : [])].forEach(o => {
      ordersMap.set(o.id, o);
    });
    const rawOrders = Array.from(ordersMap.values());
    const enrichedOrders = rawOrders.map(o => {
      const buyer = userLookup.find(u => u.id === o.buyer_id);
      return {
        ...o,
        buyer_username: buyer ? buyer.username : 'Unknown'
      };
    });

    const tasksMap = new Map();
    [...(tasksStore.tasks || []), ...(!tErr && dbTasks ? dbTasks : [])].forEach(t => {
      tasksMap.set(t.id, t);
    });
    const rawTasks = Array.from(tasksMap.values());
    const enrichedTasks = rawTasks.map(t => {
      const creator = userLookup.find(u => u.id === t.creator_id);
      const linkedOrder = t.order_id ? rawOrders.find(o => o.id === t.order_id) : null;
      return {
        ...t,
        order_code: linkedOrder?.order_code || t.task_code,
        creator_username: creator ? creator.username : 'System'
      };
    });

    return res.status(200).json({
      success: true,
      orders: enrichedOrders,
      tasks: enrichedTasks
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Moderate Marketplace Task (Approve Pending Promo Task, Pause, Resume, or Cancel)
 */
export const moderateTask = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const { action } = req.body; // 'approve' | 'pause' | 'cancel'

    let task = tasksStore.tasks.find(t => t.id === taskId);
    if (!task) {
      const { data: dbTask } = await supabase
        .from(DB_TABLES.PROMOTION_TASKS)
        .select('*')
        .eq('id', taskId)
        .maybeSingle();
      if (dbTask) {
        task = dbTask;
        tasksStore.tasks.unshift(dbTask);
      }
    }
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    let newStatus = task.status;
    if (action === 'approve' || action === 'resume') newStatus = 'active';
    else if (action === 'pause') newStatus = 'paused';
    else if (action === 'cancel') newStatus = 'cancelled';
    else {
      return res.status(400).json({ success: false, message: 'Invalid moderation action.' });
    }

    const nowIso = new Date().toISOString();
    const { error: updateErr } = await supabase
      .from(DB_TABLES.PROMOTION_TASKS)
      .update({ status: newStatus, updated_at: nowIso })
      .eq('id', taskId);

    if (updateErr) {
      console.error('[Moderate Task DB Update Error]', updateErr.message);
      return res.status(500).json({ success: false, message: 'Unable to update task status in database.' });
    }

    task.status = newStatus;

    if (task.creator_id && newStatus === 'active') {
      await createNotification({
        userId: task.creator_id,
        title: 'Campaign Approved & Live',
        message: `Your campaign #${task.task_code} ("${task.title}") has been approved by Admin and is now live on the marketplace.`,
        link: task.creator_type === 'freelancer_promo' ? '/freelancer' : '/buyer',
        type: 'campaign_approved'
      });
    }

    adminStore.auditLogs.unshift({
      id: uuidv4(),
      table_name: 'promotion_tasks',
      record_id: taskId,
      action: `TASK_${action.toUpperCase()}`,
      admin_username: req.user.username,
      details: `Moderated task #${task.task_code} (${task.title}) -> ${newStatus}.`,
      ip_address: req.ip || '127.0.0.1',
      created_at: nowIso
    });

    return res.status(200).json({
      success: true,
      message: `Task #${task.task_code} status updated to ${newStatus}.`,
      task
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get Top 50 Leaderboard Management Data & Toggle User Exclusion
 */
export const getAdminLeaderboard = (req, res) => {
  const period = String(req.query.period || 'all').toLowerCase();
  const now = Date.now();
  const startOfToday = new Date();
  startOfToday.setUTCHours(0, 0, 0, 0);

  let cutoffMs = 0;
  if (period === 'daily') cutoffMs = startOfToday.getTime();
  else if (period === 'weekly') cutoffMs = now - 7 * 86400000;
  else if (period === 'monthly') cutoffMs = now - 30 * 86400000;

  const earningRefTypes = [
    'task_reward',
    'micro_job',
    'daily_task_reward',
    'daily_task',
    'sponsor_bonus',
    'team_bonus',
    'rank_incentive',
    'business_club'
  ];

  const earningsMap = {};
  for (const tx of walletStore.transactions || []) {
    if (tx.transaction_type !== 'credit' || !earningRefTypes.includes(tx.reference_type)) continue;
    const txTime = new Date(tx.created_at || 0).getTime();
    if (cutoffMs > 0 && txTime < cutoffMs) continue;
    earningsMap[tx.user_id] = Number(((earningsMap[tx.user_id] || 0) + Number(tx.amount || 0)).toFixed(2));
  }

  const list = memoryStore.users
    .filter(u => u.role === 'freelancer')
    .map(u => {
      const prof = memoryStore.profiles[u.id] || {};
      const tier = resolveFreelancerTier(prof);
      const earned =
        period === 'all'
          ? Math.max(earningsMap[u.id] || 0, Number(prof.total_earned || 0))
          : (earningsMap[u.id] || 0);

      return {
        user_id: u.id,
        username: u.username,
        email: u.email,
        rank_name: tier.name,
        completed_tasks_count: prof.completed_tasks_count || 0,
        earned_amount: Number(earned.toFixed(2)),
        leaderboard_excluded: Boolean(prof.leaderboard_excluded)
      };
    })
    .filter(item => item.earned_amount > 0)
    .sort((a, b) => b.earned_amount - a.earned_amount)
    .slice(0, 50)
    .map((item, idx) => ({
      position: idx + 1,
      ...item
    }));

  return res.status(200).json({
    success: true,
    period,
    leaderboard: list
  });
};

export const toggleLeaderboardExclusion = (req, res) => {
  const { userId } = req.params;
  const { excluded } = req.body;

  const user = memoryStore.users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  if (!memoryStore.profiles[userId]) {
    memoryStore.profiles[userId] = {};
  }
  memoryStore.profiles[userId].leaderboard_excluded = Boolean(excluded);

  return res.status(200).json({
    success: true,
    message: `${user.username} ${excluded ? 'excluded from' : 'reinstated on'} Top 50 Leaderboard.`
  });
};

/**
 * Get Payment & Wallet Transaction Audit Trail
 */
export const getFinancialAuditTrail = (req, res) => {
  const transactions = (walletStore.transactions || []).map(tx => {
    const u = memoryStore.users.find(usr => usr.id === tx.user_id);
    return {
      ...tx,
      username: u ? u.username : 'Unknown'
    };
  });

  const payments = (ordersStore.payments || []).map(p => {
    const u = memoryStore.users.find(usr => usr.id === p.buyer_id);
    return {
      ...p,
      buyer_username: u ? u.username : 'Unknown'
    };
  });

  return res.status(200).json({
    success: true,
    transactions,
    payments
  });
};
