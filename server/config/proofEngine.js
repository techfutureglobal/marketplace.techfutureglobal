// ==============================================================================
// Shared Task Proof Verification, Buyer Approval & Admin Undo/Redo Engine
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Persists all state to Primary Supabase DB (task_proofs, task_assignments, wallets,
// promotion_tasks, buyer_orders, wallet_transactions).
// All comments in 100% professional English.
// ==============================================================================

import { v4 as uuidv4 } from 'uuid';
import { supabase } from './db.js';
import { DB_TABLES, FREELANCER_JOB_HISTORY_FIELDS } from '../../src/config/dbFields.js';
import { memoryStore } from '../controllers/authController.js';
import { ordersStore } from '../controllers/buyerController.js';
import { tasksStore } from '../controllers/freelancerController.js';
import { walletStore } from '../controllers/walletController.js';
import { adminStore } from '../controllers/adminController.js';
import { createNotification } from './notificationHelper.js';

/**
 * Process approve / reject / undo on a task proof with full Supabase DB persistence
 */
export const processProofDecision = async ({ proofId, action, feedback, actorUser, isBuyer = false, ip = '127.0.0.1' }) => {
  // 1. Load proof from DB or memory
  let proof = tasksStore.proofs.find(p => p.id === proofId);
  const { data: dbProof } = await supabase
    .from(DB_TABLES.TASK_PROOFS)
    .select('*')
    .eq('id', proofId)
    .maybeSingle();

  if (dbProof) {
    proof = dbProof;
  }

  if (!proof) {
    return { status: 404, body: { success: false, message: 'Proof record not found.' } };
  }

  // 2. Load task, assignment, order, wallet
  let task = tasksStore.tasks.find(t => t.id === proof.task_id);
  const { data: dbTask } = await supabase
    .from(DB_TABLES.PROMOTION_TASKS)
    .select('*')
    .eq('id', proof.task_id)
    .maybeSingle();
  if (dbTask) task = dbTask;

  if (isBuyer) {
    if (!task || task.creator_id !== actorUser.id) {
      return {
        status: 403,
        body: { success: false, message: 'You can only review proofs for your own campaigns.' }
      };
    }
    if (!['approve', 'reject'].includes(action)) {
      return {
        status: 400,
        body: { success: false, message: 'Buyers can only approve or reject pending proofs.' }
      };
    }
  }

  let assignment = tasksStore.assignments.find(a => a.id === proof.assignment_id);
  const { data: dbAssignment } = await supabase
    .from(DB_TABLES.TASK_ASSIGNMENTS)
    .select('*')
    .eq('id', proof.assignment_id)
    .maybeSingle();
  if (dbAssignment) assignment = dbAssignment;

  const freelancerId = proof.freelancer_id;
  const reward = Number(proof.reward_amount || task?.reward_per_task || 0);
  const taskTitle = proof.task_title || task?.title || 'Micro Job';

  // Load wallet from DB or memory
  let wallet = memoryStore.wallets[freelancerId];
  const { data: dbWallet } = await supabase
    .from(DB_TABLES.WALLETS)
    .select('*')
    .eq('user_id', freelancerId)
    .maybeSingle();
  if (dbWallet) {
    wallet = dbWallet;
    memoryStore.wallets[freelancerId] = dbWallet;
  }

  // Load linked buyer order if any
  let order = null;
  if (task?.order_id) {
    const { data: dbOrder } = await supabase
      .from(DB_TABLES.BUYER_ORDERS)
      .select('*')
      .eq('id', task.order_id)
      .maybeSingle();
    order = dbOrder || ordersStore.orders.find(o => o.id === task.order_id) || null;
  }

  const nowIso = new Date().toISOString();
  const jobCode = order?.order_code || task?.task_code || String(proof.task_id || proof.id).slice(0, 8);

  // --------------------------------------------------------------------------
  // ACTION: APPROVE (from 'pending' or Admin redo from 'rejected')
  // --------------------------------------------------------------------------
  if (action === 'approve') {
    if (proof.status === 'approved') {
      return { status: 400, body: { success: false, message: 'This proof is already approved.' } };
    }
    if (isBuyer && proof.status !== 'pending') {
      return { status: 400, body: { success: false, message: `This proof has already been ${proof.status}.` } };
    }

    const wasPending = proof.status === 'pending';

    const { error: pErr } = await supabase
      .from(DB_TABLES.TASK_PROOFS)
      .update({
        status: 'approved',
        admin_feedback: feedback || (isBuyer ? 'Approved by buyer.' : 'Approved by admin.'),
        reviewed_at: nowIso
      })
      .eq('id', proofId);

    if (pErr) {
      return { status: 500, body: { success: false, message: 'Unable to update proof status in database.' } };
    }

    await supabase
      .from(DB_TABLES.TASK_ASSIGNMENTS)
      .update({ status: 'approved' })
      .eq('id', proof.assignment_id);

    await supabase
      .from(DB_TABLES.FREELANCER_JOB_HISTORY)
      .update({ [FREELANCER_JOB_HISTORY_FIELDS.STATUS]: 'approved' })
      .eq(FREELANCER_JOB_HISTORY_FIELDS.FREELANCER_ID, freelancerId)
      .eq(FREELANCER_JOB_HISTORY_FIELDS.JOB_ID, proof.task_id);

    proof.status = 'approved';
    if (assignment) assignment.status = 'approved';

    if (wallet) {
      const pendingBefore = Number(wallet.pending_balance || 0);
      const newPending = wasPending ? Math.max(0, Number((pendingBefore - reward).toFixed(2))) : pendingBefore;
      const beforeAvail = Number(wallet.available_balance || 0);
      const newAvail = Number((beforeAvail + reward).toFixed(2));
      const newWithdraw = Number((Number(wallet.withdrawable_balance || 0) + reward).toFixed(2));

      wallet.pending_balance = newPending;
      wallet.available_balance = newAvail;
      wallet.withdrawable_balance = newWithdraw;

      await supabase
        .from(DB_TABLES.WALLETS)
        .update({
          pending_balance: newPending,
          available_balance: newAvail,
          withdrawable_balance: newWithdraw,
          updated_at: nowIso
        })
        .eq('user_id', freelancerId);

      const ledgerTx = {
        id: uuidv4(),
        wallet_id: wallet.id,
        user_id: freelancerId,
        transaction_type: 'credit',
        balance_type: 'withdrawable',
        amount: reward,
        fee: 0.00,
        balance_before: beforeAvail,
        balance_after: newAvail,
        reference_type: 'task_reward',
        reference_id: proof.task_id,
        idempotency_key: `REWARD-${proof.id}-${Date.now()}`,
        description: `Earned ৳${reward.toFixed(2)} for completed task: ${taskTitle}`,
        created_at: nowIso
      };
      walletStore.transactions.unshift(ledgerTx);
      await supabase.from(DB_TABLES.WALLET_TRANSACTIONS).insert([ledgerTx]);
    }

    if (task) {
      const newCompleted = (task.completed_quantity || 0) + 1;
      const newTaskStatus = newCompleted >= task.total_quantity ? 'completed' : 'active';
      task.completed_quantity = newCompleted;
      task.status = newTaskStatus;
      await supabase
        .from(DB_TABLES.PROMOTION_TASKS)
        .update({ completed_quantity: newCompleted, status: newTaskStatus, updated_at: nowIso })
        .eq('id', task.id);
    }

    if (order) {
      const newOrdCompleted = (order.completed_quantity || 0) + 1;
      const newOrdRemaining = Math.max(0, order.quantity - newOrdCompleted);
      const newOrdStatus = newOrdCompleted >= order.quantity ? 'completed' : 'active';
      order.completed_quantity = newOrdCompleted;
      order.remaining_quantity = newOrdRemaining;
      order.status = newOrdStatus;
      await supabase
        .from(DB_TABLES.BUYER_ORDERS)
        .update({
          completed_quantity: newOrdCompleted,
          remaining_quantity: newOrdRemaining,
          status: newOrdStatus,
          updated_at: nowIso
        })
        .eq('id', order.id);
    }

    if (memoryStore.profiles[freelancerId]) {
      const prof = memoryStore.profiles[freelancerId];
      prof.completed_tasks_count = (prof.completed_tasks_count || 0) + 1;
      if (wasPending) prof.pending_tasks_count = Math.max(0, (prof.pending_tasks_count || 1) - 1);
      prof.total_earned = Number((Number(prof.total_earned || 0) + reward).toFixed(2));
    }

    adminStore.auditLogs.unshift({
      id: uuidv4(),
      table_name: 'task_proofs',
      record_id: proofId,
      action: isBuyer ? 'BUYER_PROOF_APPROVE' : 'ADMIN_PROOF_APPROVE',
      admin_username: actorUser.username,
      details: `${isBuyer ? 'Buyer' : 'Admin'} approved proof for ${taskTitle}. Credited ৳${reward.toFixed(2)} to freelancer.`,
      ip_address: ip,
      created_at: nowIso
    });

    await createNotification({
      userId: freelancerId,
      title: `Task Proof Approved [Job ID: #${jobCode}]`,
      message: `[Job ID: #${jobCode}] Your proof for "${taskTitle}" was approved (${isBuyer ? 'by Buyer' : 'by Admin'}). ৳${reward.toFixed(2)} has been added to your Available Balance.`,
      link: '/freelancer',
      type: 'proof_approved'
    });

    if (!isBuyer && task?.creator_id && task.creator_id !== freelancerId) {
      await createNotification({
        userId: task.creator_id,
        title: `Admin Approved Proof [Job ID: #${jobCode}]`,
        message: `[Job ID: #${jobCode}] Admin approved a freelancer proof for "${taskTitle}" (৳${reward.toFixed(2)}).`,
        link: '/buyer',
        type: 'proof_approved'
      });
    }

    return {
      status: 200,
      body: {
        success: true,
        message: `Proof approved! ৳${reward.toFixed(2)} released to freelancer wallet.`,
        proof
      }
    };
  }

  // --------------------------------------------------------------------------
  // ACTION: REJECT (from 'pending', or Admin rejecting an 'appealed' proof)
  // --------------------------------------------------------------------------
  if (action === 'reject') {
    const canReject = proof.status === 'pending' || (!isBuyer && proof.status === 'appealed');
    if (!canReject) {
      return { status: 400, body: { success: false, message: `This proof is already ${proof.status}.` } };
    }

    const wasPending = proof.status === 'pending';

    await supabase
      .from(DB_TABLES.TASK_PROOFS)
      .update({
        status: 'rejected',
        admin_feedback: feedback || (isBuyer ? 'Rejected by buyer: requirements not met.' : 'Rejected by admin.'),
        reviewed_at: nowIso
      })
      .eq('id', proofId);

    await supabase
      .from(DB_TABLES.TASK_ASSIGNMENTS)
      .update({ status: 'rejected' })
      .eq('id', proof.assignment_id);

    await supabase
      .from(DB_TABLES.FREELANCER_JOB_HISTORY)
      .update({ [FREELANCER_JOB_HISTORY_FIELDS.STATUS]: 'rejected' })
      .eq(FREELANCER_JOB_HISTORY_FIELDS.FREELANCER_ID, freelancerId)
      .eq(FREELANCER_JOB_HISTORY_FIELDS.JOB_ID, proof.task_id);

    proof.status = 'rejected';
    if (assignment) assignment.status = 'rejected';

    if (wallet && wasPending) {
      const beforePending = Number(wallet.pending_balance || 0);
      const newPending = Math.max(0, Number((beforePending - reward).toFixed(2)));
      wallet.pending_balance = newPending;
      await supabase
        .from(DB_TABLES.WALLETS)
        .update({ pending_balance: newPending, updated_at: nowIso })
        .eq('user_id', freelancerId);

      const rejectTx = {
        id: uuidv4(),
        wallet_id: wallet.id,
        user_id: freelancerId,
        transaction_type: 'debit',
        balance_type: 'pending',
        amount: reward,
        fee: 0.00,
        balance_before: beforePending,
        balance_after: newPending,
        reference_type: 'task_rejected',
        reference_id: proof.task_id,
        idempotency_key: `REJECT-${proof.id}-${Date.now()}`,
        description: `Removed ৳${reward.toFixed(2)} from Pending Balance due to rejected proof: ${taskTitle}`,
        created_at: nowIso
      };
      walletStore.transactions.unshift(rejectTx);
      await supabase.from(DB_TABLES.WALLET_TRANSACTIONS).insert([rejectTx]);
    }

    await createNotification({
      userId: freelancerId,
      title: `Task Proof Rejected [Job ID: #${jobCode}]`,
      message: `[Job ID: #${jobCode}] Your proof for "${taskTitle}" was rejected (${isBuyer ? 'by Buyer' : 'by Admin'}). ৳${reward.toFixed(2)} was removed from Pending Balance. You can submit an Appeal from My Daily Tasks.`,
      link: '/freelancer',
      type: 'proof_rejected'
    });

    if (!isBuyer && task?.creator_id && task.creator_id !== freelancerId) {
      await createNotification({
        userId: task.creator_id,
        title: `Admin Rejected Proof [Job ID: #${jobCode}]`,
        message: `[Job ID: #${jobCode}] Admin rejected a freelancer proof for "${taskTitle}".`,
        link: '/buyer',
        type: 'proof_rejected'
      });
    }

    adminStore.auditLogs.unshift({
      id: uuidv4(),
      table_name: 'task_proofs',
      record_id: proofId,
      action: isBuyer ? 'BUYER_PROOF_REJECT' : 'ADMIN_PROOF_REJECT',
      admin_username: actorUser.username,
      details: `${isBuyer ? 'Buyer' : 'Admin'} rejected proof for ${taskTitle}.`,
      ip_address: ip,
      created_at: nowIso
    });

    return {
      status: 200,
      body: {
        success: true,
        message: 'Proof rejected.',
        proof
      }
    };
  }

  // --------------------------------------------------------------------------
  // ACTION: UNDO / REDO TO PENDING (Admin Only)
  // --------------------------------------------------------------------------
  if (action === 'undo') {
    if (proof.status === 'pending') {
      return { status: 400, body: { success: false, message: 'Proof is already in pending state.' } };
    }

    const wasApproved = proof.status === 'approved';

    await supabase
      .from(DB_TABLES.TASK_PROOFS)
      .update({
        status: 'pending',
        admin_feedback: feedback || `Reverted to pending by admin (${actorUser.username}).`,
        reviewed_at: null
      })
      .eq('id', proofId);

    await supabase
      .from(DB_TABLES.TASK_ASSIGNMENTS)
      .update({ status: 'submitted' })
      .eq('id', proof.assignment_id);

    proof.status = 'pending';
    if (assignment) assignment.status = 'submitted';

    if (wallet) {
      const newPending = Number((Number(wallet.pending_balance || 0) + reward).toFixed(2));
      wallet.pending_balance = newPending;

      if (wasApproved) {
        const beforeWithdraw = Number(wallet.withdrawable_balance || 0);
        const newWithdraw = Math.max(0, Number((beforeWithdraw - reward).toFixed(2)));
        const newAvail = Math.max(0, Number((Number(wallet.available_balance || 0) - reward).toFixed(2)));
        wallet.withdrawable_balance = newWithdraw;
        wallet.available_balance = newAvail;

        await supabase
          .from(DB_TABLES.WALLETS)
          .update({
            pending_balance: newPending,
            available_balance: newAvail,
            withdrawable_balance: newWithdraw,
            updated_at: nowIso
          })
          .eq('user_id', freelancerId);

        const reversalTx = {
          id: uuidv4(),
          wallet_id: wallet.id,
          user_id: freelancerId,
          transaction_type: 'debit',
          balance_type: 'withdrawable',
          amount: reward,
          fee: 0.00,
          balance_before: beforeWithdraw,
          balance_after: newWithdraw,
          reference_type: 'admin_adjustment',
          reference_id: proof.task_id,
          idempotency_key: `UNDO-${proof.id}-${Date.now()}`,
          description: `Admin undo of approved proof for ${taskTitle}`,
          created_at: nowIso
        };
        walletStore.transactions.unshift(reversalTx);
        await supabase.from(DB_TABLES.WALLET_TRANSACTIONS).insert([reversalTx]);
      } else {
        await supabase
          .from(DB_TABLES.WALLETS)
          .update({ pending_balance: newPending, updated_at: nowIso })
          .eq('user_id', freelancerId);
      }
    }

    if (wasApproved && task) {
      const newCompleted = Math.max(0, (task.completed_quantity || 1) - 1);
      task.completed_quantity = newCompleted;
      task.status = 'active';
      await supabase
        .from(DB_TABLES.PROMOTION_TASKS)
        .update({ completed_quantity: newCompleted, status: 'active', updated_at: nowIso })
        .eq('id', task.id);
    }

    if (wasApproved && order) {
      const newOrdCompleted = Math.max(0, (order.completed_quantity || 1) - 1);
      const newOrdRemaining = Math.min(order.quantity, order.quantity - newOrdCompleted);
      order.completed_quantity = newOrdCompleted;
      order.remaining_quantity = newOrdRemaining;
      order.status = 'active';
      await supabase
        .from(DB_TABLES.BUYER_ORDERS)
        .update({
          completed_quantity: newOrdCompleted,
          remaining_quantity: newOrdRemaining,
          status: 'active',
          updated_at: nowIso
        })
        .eq('id', order.id);
    }

    adminStore.auditLogs.unshift({
      id: uuidv4(),
      table_name: 'task_proofs',
      record_id: proofId,
      action: 'ADMIN_PROOF_UNDO',
      admin_username: actorUser.username,
      details: `Admin reverted ${wasApproved ? 'approved' : 'rejected'} proof back to pending for ${taskTitle}.`,
      ip_address: ip,
      created_at: nowIso
    });

    return {
      status: 200,
      body: {
        success: true,
        message: 'Proof reverted to pending status.',
        proof
      }
    };
  }

  return { status: 400, body: { success: false, message: 'Invalid action specified.' } };
};
