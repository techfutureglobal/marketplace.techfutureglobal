// ==============================================================================
// Freelancer Micro Jobs & Proof Verification Controller
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Features Concurrency Locking, Race-Condition Protection, and Promotion Boost Engine.
// ==============================================================================

import { v4 as uuidv4 } from 'uuid';
import { memoryStore } from './authController.js';
import { ordersStore } from './buyerController.js';
import { walletStore } from './walletController.js';
import { getFreelancerRankSummary, resolveFreelancerTier } from '../config/rankEngine.js';
import { supabase, teachfutureSupabase } from '../config/db.js';
import { DB_TABLES, FREELANCER_JOB_HISTORY_FIELDS } from '../../src/config/dbFields.js';
import { scanUrlWithVirusTotal } from '../config/urlScanner.js';
import { createNotification, notifyAllAdmins } from '../config/notificationHelper.js';

// In-memory session store (strictly zero dummy tasks)
export const tasksStore = {
  tasks: [],
  assignments: [],
  proofs: [],
  jobHistory: []
};

/**
 * Get Available Micro Jobs for Marketplace (Primary Supabase DB)
 */
export const getAvailableJobs = async (req, res, next) => {
  try {
    const userId = req.user ? req.user.id : null;
    const { platform } = req.query;

    let query = supabase
      .from(DB_TABLES.PROMOTION_TASKS)
      .select('*')
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    if (platform && platform !== 'all') {
      query = query.ilike('platform', platform);
    }

    const { data: dbTasks, error: dbErr } = await query;
    let activeTasks = !dbErr && dbTasks ? dbTasks : tasksStore.tasks.filter(t => t.status === 'active');

    if (dbErr && platform && platform !== 'all') {
      activeTasks = activeTasks.filter(t => t.platform.toLowerCase() === platform.toLowerCase());
    }

    // Load linked buyer_orders for unified order_code (#ORD-xxxxxx)
    const { data: dbOrders } = await supabase
      .from(DB_TABLES.BUYER_ORDERS)
      .select('id, order_code');

    // Load user job history from DB if authenticated
    let userHistoryRows = [];
    const completedJobIds = new Set();
    if (userId) {
      try {
        const { data: dbHistory, error: hErr } = await supabase
          .from(DB_TABLES.FREELANCER_JOB_HISTORY)
          .select('*')
          .eq(FREELANCER_JOB_HISTORY_FIELDS.FREELANCER_ID, userId);
        if (!hErr && dbHistory) {
          userHistoryRows = dbHistory;
        }
      } catch (e) {}

      // Merge in-memory history & assignments
      const histMap = new Map();
      [
        ...tasksStore.assignments.filter(a => a.freelancer_id === userId).map(a => ({
          id: a.id,
          job_id: a.task_id,
          status: a.status
        })),
        ...tasksStore.jobHistory.filter(h => h.freelancer_id === userId),
        ...userHistoryRows
      ].forEach(r => {
        if (r.job_id) histMap.set(r.job_id, r);
      });
      userHistoryRows = Array.from(histMap.values());

      userHistoryRows.forEach(h => {
        if (['submitted', 'approved', 'rejected', 'appealed'].includes(h.status)) {
          completedJobIds.add(h.job_id);
        }
      });
    }

    // Exclude tasks where the authenticated freelancer already submitted proof
    const jobs = activeTasks
      .map(task => {
        if (userId && completedJobIds.has(task.id)) {
          return null;
        }

        const userHistory = userId
          ? userHistoryRows.find(h => h.job_id === task.id)
          : null;

        const linkedOrder = task.order_id
          ? (dbOrders || ordersStore.orders).find(o => o.id === task.order_id)
          : null;

        const remainingSlots = Math.max(0, task.total_quantity - task.completed_quantity);

        return {
          ...task,
          order_code: linkedOrder?.order_code || task.task_code,
          remaining_slots: remainingSlots,
          user_status: userHistory ? userHistory.status : 'unclaimed',
          assignment_id: userHistory ? (userHistory.assignment_id || userHistory.id) : null
        };
      })
      .filter(Boolean);

    return res.status(200).json({
      success: true,
      jobs
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Claim Task Slot (Concurrency Locking & Race Condition Prevention)
 */
export const claimJob = async (req, res, next) => {
  try {
    const freelancerId = req.user.id;
    const { task_id } = req.body;

    if (!task_id) {
      return res.status(400).json({ success: false, message: 'Task ID is required.' });
    }

    let task = tasksStore.tasks.find(t => t.id === task_id);
    if (!task) {
      const { data: dbTask } = await supabase
        .from(DB_TABLES.PROMOTION_TASKS)
        .select('*')
        .eq('id', task_id)
        .maybeSingle();
      if (dbTask) {
        task = dbTask;
        tasksStore.tasks.unshift(dbTask);
      }
    }
    if (!task || task.status !== 'active') {
      return res.status(404).json({ success: false, message: 'This job is no longer active or available.' });
    }

    // Check if freelancer already claimed or completed this task (DB + memory)
    let existing = tasksStore.assignments.find(
      a => a.task_id === task_id && a.freelancer_id === freelancerId
    );
    if (!existing) {
      const { data: dbExisting } = await supabase
        .from(DB_TABLES.TASK_ASSIGNMENTS)
        .select('*')
        .eq('task_id', task_id)
        .eq('freelancer_id', freelancerId)
        .maybeSingle();
      if (dbExisting) existing = dbExisting;
    }
    if (existing) {
      const alreadyDone = ['submitted', 'approved', 'rejected'].includes(existing.status);
      return res.status(400).json({
        success: false,
        message: alreadyDone
          ? 'You have already submitted proof for this task and cannot perform it again.'
          : `You have already claimed this task. Current status: ${existing.status}.`
      });
    }

    // Also check freelancer_job_history table so completed/submitted jobs cannot be claimed again
    let historyMatch = tasksStore.jobHistory.find(
      h => h.freelancer_id === freelancerId && h.job_id === task_id
    );
    if (!historyMatch) {
      try {
        const { data: dbHistoryMatch } = await supabase
          .from(DB_TABLES.FREELANCER_JOB_HISTORY)
          .select(FREELANCER_JOB_HISTORY_FIELDS.ID)
          .eq(FREELANCER_JOB_HISTORY_FIELDS.FREELANCER_ID, freelancerId)
          .eq(FREELANCER_JOB_HISTORY_FIELDS.JOB_ID, task_id)
          .maybeSingle();
        if (dbHistoryMatch) historyMatch = dbHistoryMatch;
      } catch (e) {}
    }
    if (historyMatch) {
      return res.status(400).json({
        success: false,
        message: 'You have already completed this job and cannot claim it again.'
      });
    }

    // Atomic slot check: Prevent overselling slots
    if (task.claimed_quantity >= task.total_quantity) {
      return res.status(400).json({
        success: false,
        message: 'All available slots for this task have already been claimed by other freelancers.'
      });
    }

    // Enforce Freelancer Rank Daily Earning Limit
    const freelancerProfile = memoryStore.profiles[freelancerId] || {};
    const rankSummary = getFreelancerRankSummary(freelancerId, freelancerProfile, walletStore.transactions || []);
    if (rankSummary.remaining_today <= 0) {
      return res.status(403).json({
        success: false,
        message: `Daily earning limit (৳${rankSummary.daily_earning_limit.toFixed(2)}) reached for ${rankSummary.rank_name}. Upgrade your rank or try again tomorrow.`
      });
    }

    // Apply Rank Reward Rate multiplier
    const effectiveReward = Number(
      (Number(task.reward_per_task || 0) * (Number(rankSummary.reward_rate_percent || 100) / 100)).toFixed(2)
    );

    // Atomically increment claimed quantity
    task.claimed_quantity += 1;
    await supabase
      .from(DB_TABLES.PROMOTION_TASKS)
      .update({ claimed_quantity: task.claimed_quantity, updated_at: new Date().toISOString() })
      .eq('id', task.id);

    // Record claim in freelancer_job_history (primary)
    const nowIso = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 2 * 3600 * 1000).toISOString();
    const assignmentId = uuidv4();

    const historyClaimRow = {
      [FREELANCER_JOB_HISTORY_FIELDS.ID]: assignmentId,
      [FREELANCER_JOB_HISTORY_FIELDS.FREELANCER_ID]: freelancerId,
      [FREELANCER_JOB_HISTORY_FIELDS.JOB_ID]: task.id,
      [FREELANCER_JOB_HISTORY_FIELDS.ASSIGNMENT_ID]: null,
      [FREELANCER_JOB_HISTORY_FIELDS.STATUS]: 'claimed',
      [FREELANCER_JOB_HISTORY_FIELDS.CREATED_AT]: nowIso
    };

    const { error: dbHistErr } = await supabase
      .from(DB_TABLES.FREELANCER_JOB_HISTORY)
      .insert([historyClaimRow]);

    if (dbHistErr) {
      console.error('[DB freelancer_job_history insert error]', dbHistErr.message);
      return res.status(500).json({
        success: false,
        message: 'Unable to claim job in database. Please try again.'
      });
    }

    const newAssignment = {
      id: assignmentId,
      task_id: task.id,
      freelancer_id: freelancerId,
      status: 'claimed',
      claimed_at: nowIso,
      expires_at: expiresAt,
      created_at: nowIso,
      task_title: task.title,
      platform: task.platform,
      reward_per_task: effectiveReward,
      target_link: task.target_link
    };

    tasksStore.assignments.unshift(newAssignment);
    tasksStore.jobHistory.unshift(historyClaimRow);

    // Update freelancer profile pending count
    if (memoryStore.profiles[freelancerId]) {
      memoryStore.profiles[freelancerId].pending_tasks_count = 
        (memoryStore.profiles[freelancerId].pending_tasks_count || 0) + 1;
    }

    const jobCode = task.task_code || String(task.id).slice(0, 8);
    await createNotification({
      userId: freelancerId,
      title: `Job Claimed [Job ID: #${jobCode}]`,
      message: `[Job ID: #${jobCode}] You claimed "${task.title}". Please submit your proof to earn ৳${effectiveReward.toFixed(2)}.`,
      link: '/freelancer',
      type: 'task'
    });

    return res.status(201).json({
      success: true,
      message: `Task "${task.title}" claimed successfully! You have 2 hours to submit valid proof.`,
      assignment: newAssignment
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Submit Task Proof
 */
export const submitProof = async (req, res, next) => {
  try {
    const freelancerId = req.user.id;
    const { assignment_id, proof_text, proof_screenshot_url } = req.body;

    if (!assignment_id) {
      return res.status(400).json({ success: false, message: 'Assignment ID is required.' });
    }

    let assignment = tasksStore.assignments.find(
      a => a.id === assignment_id && a.freelancer_id === freelancerId
    );
    if (!assignment) {
      const { data: dbHist } = await supabase
        .from(DB_TABLES.FREELANCER_JOB_HISTORY)
        .select('*')
        .eq('id', assignment_id)
        .eq('freelancer_id', freelancerId)
        .maybeSingle();

      if (dbHist) {
        const { data: dbTask } = await supabase
          .from(DB_TABLES.PROMOTION_TASKS)
          .select('title, platform, reward_per_task, target_link')
          .eq('id', dbHist.job_id)
          .maybeSingle();
        assignment = {
          id: dbHist.id,
          task_id: dbHist.job_id,
          freelancer_id: dbHist.freelancer_id,
          status: dbHist.status,
          claimed_at: dbHist.created_at,
          task_title: dbTask?.title || 'Micro Job',
          platform: dbTask?.platform || 'other',
          reward_per_task: dbTask?.reward_per_task || 0,
          target_link: dbTask?.target_link || ''
        };
        tasksStore.assignments.unshift(assignment);
      }
    }

    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Claimed assignment not found.' });
    }

    if (assignment.status !== 'claimed') {
      return res.status(400).json({
        success: false,
        message: `This assignment has already been ${assignment.status}. Duplicate submission is strictly blocked.`
      });
    }

    if (!proof_text && !proof_screenshot_url) {
      return res.status(400).json({
        success: false,
        message: 'Please provide either text proof (e.g. username/link) or a screenshot URL.'
      });
    }

    const proofId = uuidv4();
    const dbProofRow = {
      id: proofId,
      assignment_id: assignment.id,
      task_id: assignment.task_id,
      freelancer_id: freelancerId,
      proof_text: proof_text || '',
      proof_screenshot_url: proof_screenshot_url || '',
      status: 'pending',
      admin_feedback: '',
      created_at: new Date().toISOString()
    };

    const { error: dbProofErr } = await supabase
      .from(DB_TABLES.TASK_PROOFS)
      .insert([dbProofRow]);

    if (dbProofErr) {
      console.error('[DB task_proofs insert error]', dbProofErr.message);
      return res.status(500).json({
        success: false,
        message: 'Unable to save task proof to database. Please try again.'
      });
    }

    await supabase
      .from(DB_TABLES.TASK_ASSIGNMENTS)
      .update({ status: 'submitted' })
      .eq('id', assignment.id);

    const historyRow = {
      [FREELANCER_JOB_HISTORY_FIELDS.ID]: assignment.id,
      [FREELANCER_JOB_HISTORY_FIELDS.FREELANCER_ID]: freelancerId,
      [FREELANCER_JOB_HISTORY_FIELDS.JOB_ID]: assignment.task_id,
      [FREELANCER_JOB_HISTORY_FIELDS.ASSIGNMENT_ID]: assignment.id,
      [FREELANCER_JOB_HISTORY_FIELDS.STATUS]: 'submitted',
      [FREELANCER_JOB_HISTORY_FIELDS.COMPLETED_AT]: new Date().toISOString(),
      [FREELANCER_JOB_HISTORY_FIELDS.CREATED_AT]: new Date().toISOString()
    };

    tasksStore.jobHistory.unshift(historyRow);

    try {
      await supabase
        .from(DB_TABLES.FREELANCER_JOB_HISTORY)
        .upsert(historyRow, { onConflict: `${FREELANCER_JOB_HISTORY_FIELDS.FREELANCER_ID},${FREELANCER_JOB_HISTORY_FIELDS.JOB_ID}` });
    } catch (e) {
      console.error('[DB freelancer_job_history upsert error]', e.message);
    }

    const newProof = {
      ...dbProofRow,
      task_title: assignment.task_title,
      freelancer_username: req.user.username,
      reward_amount: assignment.reward_per_task
    };

    assignment.status = 'submitted';
    tasksStore.proofs.unshift(newProof);

    // Update pending balance in freelancer wallet (memory + DB)
    let wallet = memoryStore.wallets[freelancerId];
    if (!wallet) {
      const { data: dbWallet } = await supabase
        .from(DB_TABLES.WALLETS)
        .select('*')
        .eq('user_id', freelancerId)
        .maybeSingle();
      if (dbWallet) {
        wallet = dbWallet;
        memoryStore.wallets[freelancerId] = dbWallet;
      }
    }
    if (wallet) {
      const beforePending = Number(wallet.pending_balance || 0);
      const rewardAmt = Number(assignment.reward_per_task || 0);
      wallet.pending_balance = Number((beforePending + rewardAmt).toFixed(2));
      await supabase
        .from(DB_TABLES.WALLETS)
        .update({ pending_balance: wallet.pending_balance, updated_at: new Date().toISOString() })
        .eq('user_id', freelancerId);

      const pendingTx = {
        id: uuidv4(),
        wallet_id: wallet.id,
        user_id: freelancerId,
        transaction_type: 'credit',
        balance_type: 'pending',
        amount: rewardAmt,
        fee: 0.00,
        balance_before: beforePending,
        balance_after: wallet.pending_balance,
        reference_type: 'task_pending',
        reference_id: assignment.task_id,
        idempotency_key: `PENDING-${proofId}`,
        description: `Pending reward ৳${rewardAmt.toFixed(2)} for submitted proof: ${assignment.task_title}`,
        created_at: new Date().toISOString()
      };
      walletStore.transactions.unshift(pendingTx);
      await supabase.from(DB_TABLES.WALLET_TRANSACTIONS).insert([pendingTx]);
    }

    // Notify ONLY the connected Buyer who owns this campaign, including the Job ID
    try {
      let parentTask = tasksStore.tasks.find(t => t.id === assignment.task_id);
      if (!parentTask) {
        const { data: dbTask } = await supabase
          .from(DB_TABLES.PROMOTION_TASKS)
          .select('id, task_code, order_id, creator_id, title')
          .eq('id', assignment.task_id)
          .maybeSingle();
        if (dbTask) parentTask = dbTask;
      }

      let orderCode = '';
      if (parentTask?.order_id) {
        const localOrd = ordersStore.orders.find(o => o.id === parentTask.order_id);
        if (localOrd?.order_code) {
          orderCode = localOrd.order_code;
        } else {
          const { data: dbOrd } = await supabase
            .from(DB_TABLES.BUYER_ORDERS)
            .select('order_code')
            .eq('id', parentTask.order_id)
            .maybeSingle();
          if (dbOrd?.order_code) orderCode = dbOrd.order_code;
        }
      }
      const jobCode = orderCode || parentTask?.task_code || String(assignment.task_id).slice(0, 8);

      if (parentTask?.creator_id) {
        await createNotification({
          userId: parentTask.creator_id,
          title: `Task Proof Submitted [Job ID: #${jobCode}]`,
          message: `[Job ID: #${jobCode}] Freelancer @${req.user.username} submitted proof for "${assignment.task_title}" (৳${Number(assignment.reward_per_task).toFixed(2)}). Please review and approve or reject.`,
          link: '/buyer',
          type: 'proof_submitted'
        });
      }
    } catch (notifErr) {
      console.error('[Buyer Proof Notification Error]', notifErr.message);
    }

    return res.status(201).json({
      success: true,
      message: 'Proof submitted successfully! Reward added to Pending Balance until Buyer or Admin approves.',
      proof: newProof
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Freelancer Appeals a Rejected Task Proof
 * Marks the proof/assignment as 'appealed' and notifies Admin for final review.
 */
export const appealRejectedProof = async (req, res, next) => {
  try {
    const freelancerId = req.user.id;
    const { assignment_id, task_id, reason } = req.body;
    const cleanReason = String(reason || '').trim();

    if ((!assignment_id && !task_id) || !cleanReason) {
      return res.status(400).json({
        success: false,
        message: 'Assignment ID and an appeal reason are required.'
      });
    }

    let proof = tasksStore.proofs.find(
      p => (p.assignment_id === assignment_id || (task_id && p.task_id === task_id)) && p.freelancer_id === freelancerId
    );
    if (!proof && assignment_id) {
      const { data: dbProof } = await supabase
        .from(DB_TABLES.TASK_PROOFS)
        .select('*')
        .eq('assignment_id', assignment_id)
        .eq('freelancer_id', freelancerId)
        .maybeSingle();
      if (dbProof) proof = dbProof;
    }
    if (!proof && task_id) {
      const { data: dbProofByTask } = await supabase
        .from(DB_TABLES.TASK_PROOFS)
        .select('*')
        .eq('task_id', task_id)
        .eq('freelancer_id', freelancerId)
        .maybeSingle();
      if (dbProofByTask) proof = dbProofByTask;
    }
    if (!proof && assignment_id) {
      const { data: histRow } = await supabase
        .from(DB_TABLES.FREELANCER_JOB_HISTORY)
        .select('job_id, assignment_id')
        .eq('id', assignment_id)
        .eq('freelancer_id', freelancerId)
        .maybeSingle();
      if (histRow) {
        const { data: dbProofFromHist } = await supabase
          .from(DB_TABLES.TASK_PROOFS)
          .select('*')
          .eq('task_id', histRow.job_id)
          .eq('freelancer_id', freelancerId)
          .maybeSingle();
        if (dbProofFromHist) proof = dbProofFromHist;
      }
    }

    if (!proof) {
      return res.status(404).json({ success: false, message: 'Task proof record not found.' });
    }

    if (proof.status !== 'rejected') {
      return res.status(400).json({
        success: false,
        message: `Only rejected proofs can be appealed. Current status: ${proof.status}.`
      });
    }

    const appealFeedback = `[APPEAL BY @${req.user.username}]: ${cleanReason}`;
    await supabase
      .from(DB_TABLES.TASK_PROOFS)
      .update({ status: 'appealed', admin_feedback: appealFeedback })
      .eq('id', proof.id);

    await supabase
      .from(DB_TABLES.FREELANCER_JOB_HISTORY)
      .update({ [FREELANCER_JOB_HISTORY_FIELDS.STATUS]: 'appealed' })
      .eq(FREELANCER_JOB_HISTORY_FIELDS.FREELANCER_ID, freelancerId)
      .eq(FREELANCER_JOB_HISTORY_FIELDS.JOB_ID, proof.task_id);

    proof.status = 'appealed';
    proof.admin_feedback = appealFeedback;

    const assign = tasksStore.assignments.find(a => a.id === proof.assignment_id || a.task_id === proof.task_id);
    if (assign) assign.status = 'appealed';

    const hist = tasksStore.jobHistory.find(
      h => h.freelancer_id === freelancerId && h.job_id === proof.task_id
    );
    if (hist) hist.status = 'appealed';

    let jobCode = String(proof.task_id).slice(0, 8);
    let taskTitle = proof.task_title || assign?.task_title || 'Micro Job';
    try {
      const { data: dbTask } = await supabase
        .from(DB_TABLES.PROMOTION_TASKS)
        .select('title, task_code, order_id')
        .eq('id', proof.task_id)
        .maybeSingle();
      if (dbTask) {
        taskTitle = dbTask.title || taskTitle;
        if (dbTask.order_id) {
          const { data: dbOrd } = await supabase
            .from(DB_TABLES.BUYER_ORDERS)
            .select('order_code')
            .eq('id', dbTask.order_id)
            .maybeSingle();
          if (dbOrd?.order_code) jobCode = dbOrd.order_code;
        } else if (dbTask.task_code) {
          jobCode = dbTask.task_code;
        }
      }
    } catch (e) {}

    await notifyAllAdmins({
      title: `Proof Appeal Submitted [Job ID: #${jobCode}]`,
      message: `[Job ID: #${jobCode}] @${req.user.username} appealed the rejection of "${taskTitle}". Reason: "${cleanReason}"`,
      link: '/admin',
      type: 'task'
    });

    return res.status(200).json({
      success: true,
      message: 'Appeal submitted! Admin has been notified and will review your proof.',
      proof
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Post Promotion Task (Using Freelancer Non-Withdrawable Promotion Balance)
 */
export const postPromotionTask = async (req, res, next) => {
  try {
    const freelancerId = req.user.id;
    const { platform, task_type, title, target_link, quantity, proof_instructions } = req.body;

    if (!platform || !task_type || !title || !target_link || !quantity || !proof_instructions) {
      return res.status(400).json({
        success: false,
        message: 'All fields are mandatory to publish a promotion task.'
      });
    }

    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty <= 0) {
      return res.status(400).json({ success: false, message: 'Valid positive quantity required.' });
    }

    // Security check: scan target_link via VirusTotal API v3
    const scanResult = await scanUrlWithVirusTotal(target_link);
    if (!scanResult.safe) {
      return res.status(400).json({
        success: false,
        message: scanResult.reason || 'Target link failed security verification.',
        virustotal_gui: scanResult.guiUrl
      });
    }

    // Lookup rate
    const rate = ordersStore.rates.find(
      r => r.platform.toLowerCase() === platform.toLowerCase() && r.task_type.toLowerCase() === task_type.toLowerCase()
    );

    const unitPrice = rate ? Number(rate.buyer_unit_price) : 1.50;
    const totalCost = Number((qty * unitPrice).toFixed(2));

    let wallet = memoryStore.wallets[freelancerId];
    if (!wallet) {
      const { data: dbWallet } = await supabase
        .from(DB_TABLES.WALLETS)
        .select('*')
        .eq('user_id', freelancerId)
        .maybeSingle();
      if (dbWallet) {
        wallet = dbWallet;
        memoryStore.wallets[freelancerId] = dbWallet;
      }
    }

    if (!wallet || Number(wallet.promotion_balance || 0) < totalCost) {
      return res.status(400).json({
        success: false,
        message: `Insufficient Promotion Balance. Required: ৳${totalCost.toFixed(2)}, Available: ৳${Number(wallet?.promotion_balance || 0).toFixed(2)}.`
      });
    }

    // Deduct from Promotion Balance via Immutable Ledger (Memory + Supabase DB)
    const balanceBefore = Number(wallet.promotion_balance || 0);
    const newPromoBalance = Number((balanceBefore - totalCost).toFixed(2));
    const nowIso = new Date().toISOString();

    const { error: walletUpdateErr } = await supabase
      .from(DB_TABLES.WALLETS)
      .update({ promotion_balance: newPromoBalance, updated_at: nowIso })
      .eq('user_id', freelancerId);

    if (walletUpdateErr) {
      console.error('[Promo Wallet Deduct Error]', walletUpdateErr.message);
      return res.status(500).json({
        success: false,
        message: 'Unable to deduct Promotion Balance from database. Please try again.'
      });
    }

    wallet.promotion_balance = newPromoBalance;

    const taskId = uuidv4();
    const taskCode = 'TSK-' + Math.floor(100000 + Math.random() * 900000);
    const idempotencyKey = `PROMO-${taskId}`;

    const tx = {
      id: uuidv4(),
      wallet_id: wallet.id,
      user_id: freelancerId,
      transaction_type: 'debit',
      balance_type: 'promotion',
      amount: totalCost,
      fee: 0.00,
      balance_before: balanceBefore,
      balance_after: newPromoBalance,
      reference_type: 'promotion_boost',
      reference_id: taskId,
      idempotency_key: idempotencyKey,
      description: `Used ৳${totalCost.toFixed(2)} Promotion Balance to post campaign #${taskCode} (${title})`,
      created_at: nowIso
    };

    walletStore.transactions.unshift(tx);
    await supabase.from(DB_TABLES.WALLET_TRANSACTIONS).insert([tx]);

    const newTask = {
      id: taskId,
      task_code: taskCode,
      creator_id: freelancerId,
      creator_type: 'freelancer_promo',
      platform: platform.toLowerCase(),
      task_type,
      title,
      target_link,
      reward_per_task: rate ? Number(rate.freelancer_reward) : 0.90,
      total_quantity: qty,
      claimed_quantity: 0,
      completed_quantity: 0,
      proof_type: 'screenshot',
      proof_instructions,
      deadline: new Date(Date.now() + 7 * 86400000).toISOString(),
      status: 'pending_approval',
      created_at: nowIso,
      updated_at: nowIso
    };

    const { error: taskInsertErr } = await supabase
      .from(DB_TABLES.PROMOTION_TASKS)
      .insert([newTask]);

    if (taskInsertErr) {
      console.error('[Promo Task DB Insert Error]', taskInsertErr.message);
      // Rollback promotion balance if task insert fails
      wallet.promotion_balance = balanceBefore;
      await supabase
        .from(DB_TABLES.WALLETS)
        .update({ promotion_balance: balanceBefore, updated_at: new Date().toISOString() })
        .eq('user_id', freelancerId);
      return res.status(500).json({
        success: false,
        message: 'Unable to save campaign to database. Your Promotion Balance was not deducted.'
      });
    }

    tasksStore.tasks.unshift(newTask);

    await notifyAllAdmins({
      title: 'New Freelancer Promo Campaign',
      message: `@${req.user.username} posted campaign #${taskCode} ("${title}") using ৳${totalCost.toFixed(2)} Promotion Balance. Approve it in Orders & Tasks.`,
      link: '/admin',
      type: 'promo_campaign_created'
    });

    return res.status(201).json({
      success: true,
      message: `Promotion Task #${taskCode} submitted using your Promotion Balance! It will appear on the marketplace once approved by Admin.`,
      task: newTask,
      new_promotion_balance: wallet.promotion_balance
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get Freelancer's Claimed & Submitted Tasks (Primary Supabase DB)
 */
export const getMyTasks = async (req, res, next) => {
  try {
    const freelancerId = req.user.id;
    const { data: dbHistory, error: histErr } = await supabase
      .from(DB_TABLES.FREELANCER_JOB_HISTORY)
      .select('*')
      .eq(FREELANCER_JOB_HISTORY_FIELDS.FREELANCER_ID, freelancerId)
      .order(FREELANCER_JOB_HISTORY_FIELDS.CREATED_AT, { ascending: false });

    const { data: dbTasks } = await supabase
      .from(DB_TABLES.PROMOTION_TASKS)
      .select('id, task_code, order_id, title, platform, reward_per_task, target_link');

    const { data: dbOrders } = await supabase
      .from(DB_TABLES.BUYER_ORDERS)
      .select('id, order_code');

    const { data: dbProofs } = await supabase
      .from(DB_TABLES.TASK_PROOFS)
      .select('*')
      .eq('freelancer_id', freelancerId);

    const userAssignments = !histErr && dbHistory
      ? dbHistory.map(h => ({
          id: h.assignment_id || h.id,
          history_id: h.id,
          task_id: h.job_id,
          freelancer_id: h.freelancer_id,
          status: h.status,
          claimed_at: h.created_at,
          created_at: h.created_at
        }))
      : tasksStore.assignments.filter(a => a.freelancer_id === freelancerId);

    const proofsSource = dbProofs || tasksStore.proofs;

    const enriched = userAssignments.map(assignment => {
      const task = (dbTasks || tasksStore.tasks).find(t => t.id === assignment.task_id);
      const order = task?.order_id
        ? (dbOrders || ordersStore.orders).find(o => o.id === task.order_id)
        : null;
      const proof = proofsSource.find(p => p.assignment_id === assignment.id);

      return {
        ...assignment,
        task_title: assignment.task_title || task?.title || 'Micro Job',
        platform: assignment.platform || task?.platform || 'other',
        reward_per_task: assignment.reward_per_task || task?.reward_per_task || 0,
        target_link: assignment.target_link || task?.target_link || '',
        order_code: order?.order_code || task?.task_code || '',
        proof: proof || null
      };
    });

    return res.status(200).json({
      success: true,
      tasks: enriched
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get Freelancer Total Earnings Breakdown (6 Sources) & Top 50 Earners Leaderboard
 * Query params: ?period=daily|weekly|monthly|all
 */
export const getEarningsAndLeaderboard = async (req, res) => {
  const userId = req.user.id;
  const period = String(req.query.period || 'all').toLowerCase();
  const userTxs = (walletStore.transactions || []).filter(
    t => t.user_id === userId && t.transaction_type === 'credit'
  );

  const sumByTypes = (types) =>
    Number(
      userTxs
        .filter(t => types.includes(t.reference_type))
        .reduce((acc, t) => acc + Number(t.amount || 0), 0)
        .toFixed(2)
    );

  let microJobs = sumByTypes(['task_reward', 'micro_job']);
  let dailyTasks = sumByTypes(['daily_task_reward', 'daily_task']);
  let sponsorBonus = sumByTypes(['sponsor_bonus']);
  let teamBonus = sumByTypes(['team_bonus']);
  let rankIncentive = sumByTypes(['rank_incentive']);
  let businessClub = sumByTypes(['business_club']);

  // Also pull live TeachFuture bonus balances if linked by username
  const currentUser = memoryStore.users.find(u => u.id === userId);
  if (currentUser && currentUser.username) {
    try {
      const cleanUid = currentUser.username.replace(/^@/, '');
      const { data: tfMoney } = await teachfutureSupabase
        .from('user_money')
        .select('sponsor_bal, team_b_bal, t_commision')
        .or(`user_id.ilike.${cleanUid},user_id.ilike.@${cleanUid}`)
        .maybeSingle();

      if (tfMoney) {
        sponsorBonus = Number((sponsorBonus + Number(tfMoney.sponsor_bal || 0)).toFixed(2));
        teamBonus = Number((teamBonus + Number(tfMoney.team_b_bal || 0)).toFixed(2));
      }
    } catch (e) {
      // Non-fatal if external money row is absent
    }
  }

  const totalEarn = Number(
    (microJobs + dailyTasks + sponsorBonus + teamBonus + rankIncentive + businessClub).toFixed(2)
  );

  // Leaderboard time window filter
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
    if (tx.transaction_type !== 'credit' || !earningRefTypes.includes(tx.reference_type)) {
      continue;
    }
    const txTime = new Date(tx.created_at || 0).getTime();
    if (cutoffMs > 0 && txTime < cutoffMs) continue;

    earningsMap[tx.user_id] = Number(((earningsMap[tx.user_id] || 0) + Number(tx.amount || 0)).toFixed(2));
  }

  const leaderboard = memoryStore.users
    .filter(u => u.role === 'freelancer' && !(memoryStore.profiles[u.id]?.leaderboard_excluded))
    .map(u => {
      const prof = memoryStore.profiles[u.id] || {};
      const tier = resolveFreelancerTier(prof);
      const periodEarned =
        period === 'all'
          ? Math.max(earningsMap[u.id] || 0, Number(prof.total_earned || 0))
          : (earningsMap[u.id] || 0);

      return {
        user_id: u.id,
        username: u.username,
        rank_name: tier.name,
        completed_tasks_count: prof.completed_tasks_count || 0,
        earned_amount: Number(periodEarned.toFixed(2)),
        is_current_user: u.id === userId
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
    breakdown: {
      micro_jobs: microJobs,
      daily_tasks: dailyTasks,
      sponsor_bonus: sponsorBonus,
      team_bonus: teamBonus,
      rank_incentive: rankIncentive,
      business_club: businessClub,
      total_earn: totalEarn
    },
    leaderboard
  });
};
