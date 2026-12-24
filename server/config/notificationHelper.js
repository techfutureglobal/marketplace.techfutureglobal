// ==============================================================================
// Centralized Notification Helper & 3-Day Overdue Proof Escalation Engine
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Persists notifications to Primary Supabase DB (`notifications` table) with
// in-memory mirror for instant delivery.
// ==============================================================================

import { v4 as uuidv4 } from 'uuid';
import { supabase } from './db.js';
import { DB_TABLES, NOTIFICATIONS_FIELDS, USERS_FIELDS } from '../../src/config/dbFields.js';

const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;
const ADMIN_FALLBACK_UUID = '00000000-0000-4000-8000-000000000001';
const notificationsStore = [];
const escalatedProofIds = new Set();

const ensureFallbackAdminUser = async () => {
  try {
    const { error } = await supabase.from(DB_TABLES.USERS).upsert(
      {
        id: ADMIN_FALLBACK_UUID,
        username: 'system_admin_notif',
        email: 'system_admin_notif@marketplace.techfutureglobal.com',
        phone: '01700000009',
        password_hash: 'EXTERNAL_AUTH_TEACHFUTURE',
        role: 'admin',
        status: 'active',
        referral_code: 'SYSADMIN01'
      },
      { onConflict: 'id' }
    );
    if (error) {
      console.error('[Ensure Fallback Admin User Error]', error.message);
    }
  } catch (err) {
    console.error('[Ensure Fallback Admin User Exception]', err.message);
  }
};

const ALLOWED_NOTIFICATION_TYPES = new Set(['order', 'payment', 'task', 'wallet', 'security', 'system']);

const normalizeNotificationType = (rawType = 'system') => {
  const t = String(rawType || 'system').toLowerCase();
  if (ALLOWED_NOTIFICATION_TYPES.has(t)) return t;
  if (t.includes('payment')) return 'payment';
  if (t.includes('order') || t.includes('campaign')) return 'order';
  if (t.includes('proof') || t.includes('job') || t.includes('task')) return 'task';
  if (t.includes('wallet') || t.includes('withdraw')) return 'wallet';
  if (t.includes('security') || t.includes('lock') || t.includes('otp')) return 'security';
  return 'system';
};

/**
 * Create and persist a notification for a specific user
 */
export const createNotification = async ({ userId, title, message, link = '', type = 'system' }) => {
  if (!userId || !title || !message) return null;

  const normalizedType = normalizeNotificationType(type);
  const row = {
    [NOTIFICATIONS_FIELDS.ID]: uuidv4(),
    [NOTIFICATIONS_FIELDS.USER_ID]: userId,
    [NOTIFICATIONS_FIELDS.TITLE]: title,
    [NOTIFICATIONS_FIELDS.MESSAGE]: message,
    [NOTIFICATIONS_FIELDS.LINK]: link,
    [NOTIFICATIONS_FIELDS.IS_READ]: false,
    [NOTIFICATIONS_FIELDS.TYPE]: normalizedType,
    [NOTIFICATIONS_FIELDS.CREATED_AT]: new Date().toISOString()
  };

  notificationsStore.unshift(row);
  if (notificationsStore.length > 500) notificationsStore.pop();

  try {
    const { error } = await supabase.from(DB_TABLES.NOTIFICATIONS).insert([row]);
    if (error) {
      console.error('[Notification DB Insert Error]', error.message);
    }
  } catch (err) {
    console.error('[Notification DB Insert Exception]', err.message);
  }

  return row;
};

/**
 * Send a notification to all Admin accounts
 */
export const notifyAllAdmins = async ({ title, message, link = '/admin', type = 'admin_alert' }) => {
  const adminIds = new Set();
  try {
    const { data: dbAdmins } = await supabase
      .from(DB_TABLES.USERS)
      .select(USERS_FIELDS.ID)
      .eq(USERS_FIELDS.ROLE, 'admin');
    if (dbAdmins) {
      dbAdmins.forEach((a) => adminIds.add(a[USERS_FIELDS.ID]));
    }
  } catch (err) {}

  // Ensure a valid UUID admin user exists in `users` so Supabase FK constraint succeeds
  if (adminIds.size === 0) {
    await ensureFallbackAdminUser();
    adminIds.add(ADMIN_FALLBACK_UUID);
  }

  const results = [];
  for (const adminId of adminIds) {
    const created = await createNotification({ userId: adminId, title, message, link, type });
    if (created) results.push(created);
  }
  return results;
};

/**
 * Send a notification to all active Freelancer accounts
 */
export const notifyAllFreelancers = async ({ title, message, link = '/freelancer', type = 'new_job' }) => {
  const freelancerIds = new Set();
  try {
    const { data: dbFreelancers } = await supabase
      .from(DB_TABLES.USERS)
      .select(USERS_FIELDS.ID)
      .eq(USERS_FIELDS.ROLE, 'freelancer');
    if (dbFreelancers) {
      dbFreelancers.forEach((f) => freelancerIds.add(f[USERS_FIELDS.ID]));
    }
  } catch (err) {}

  const results = [];
  for (const fId of freelancerIds) {
    const created = await createNotification({ userId: fId, title, message, link, type });
    if (created) results.push(created);
  }
  return results;
};

/**
 * Escalate pending task proofs older than 3 days (72h) with an Admin notification
 */
export const checkAndEscalateOverdueProofs = async (tasksList = [], proofsList = []) => {
  const now = Date.now();
  let pendingProofs = [];

  try {
    const { data: dbPending } = await supabase
      .from(DB_TABLES.TASK_PROOFS)
      .select('*')
      .eq('status', 'pending');
    if (dbPending) pendingProofs = dbPending;
  } catch (err) {}

  if (pendingProofs.length === 0 && Array.isArray(proofsList)) {
    pendingProofs = proofsList.filter((p) => p.status === 'pending');
  }

  for (const proof of pendingProofs) {
    if (!proof?.id || !proof?.created_at) continue;
    if (escalatedProofIds.has(proof.id)) continue;

    const createdMs = new Date(proof.created_at).getTime();
    if (!Number.isFinite(createdMs) || now - createdMs < THREE_DAYS_MS) continue;

    escalatedProofIds.add(proof.id);
    let task = tasksList.find((t) => t.id === proof.task_id);
    if (!task) {
      try {
        const { data: dbTask } = await supabase
          .from(DB_TABLES.PROMOTION_TASKS)
          .select('id, task_code, order_id, title')
          .eq('id', proof.task_id)
          .maybeSingle();
        if (dbTask) task = dbTask;
      } catch (e) {}
    }

    let orderCode = proof.order_code || '';
    if (!orderCode && task?.order_id) {
      try {
        const { data: dbOrder } = await supabase
          .from(DB_TABLES.BUYER_ORDERS)
          .select('order_code')
          .eq('id', task.order_id)
          .maybeSingle();
        if (dbOrder?.order_code) orderCode = dbOrder.order_code;
      } catch (e) {}
    }

    const jobCode = orderCode || task?.task_code || String(proof.task_id || proof.id).slice(0, 8);
    const taskTitle = proof.task_title || task?.title || 'Micro Job';

    await notifyAllAdmins({
      title: `3-Day Unreviewed Proof [Job ID: #${jobCode}]`,
      message: `[Job ID: #${jobCode}] Proof for "${taskTitle}" has been pending Buyer review for over 3 days. Admin review required.`,
      link: '/admin',
      type: 'proof_overdue'
    });
  }
};

/**
 * Fetch notifications for a user (includes admin-global if role === 'admin')
 */
export const getUserNotifications = async (user) => {
  if (!user?.id) return [];

  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(user.id));
  const targetIds = isUuid ? [user.id] : [];
  if (user.role === 'admin') {
    if (!targetIds.includes(ADMIN_FALLBACK_UUID)) {
      targetIds.push(ADMIN_FALLBACK_UUID);
    }
  }

  let dbRows = [];
  if (targetIds.length > 0) {
    try {
      const { data, error } = await supabase
        .from(DB_TABLES.NOTIFICATIONS)
        .select('*')
        .in(NOTIFICATIONS_FIELDS.USER_ID, targetIds)
        .order(NOTIFICATIONS_FIELDS.CREATED_AT, { ascending: false })
        .limit(50);
      if (error) console.error('[Get Notifications DB Error]', error.message);
      if (data) dbRows = data;
    } catch (err) {}
  }

  const memTargetIds = [user.id, ...(user.role === 'admin' ? [ADMIN_FALLBACK_UUID, 'admin-global'] : [])];
  const memRows = notificationsStore.filter((n) => memTargetIds.includes(n.user_id));
  const mergedMap = new Map();
  [...dbRows, ...memRows].forEach((n) => {
    if (!mergedMap.has(n.id)) mergedMap.set(n.id, n);
  });

  return Array.from(mergedMap.values()).sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
};

export const markNotificationRead = async (user, notifId) => {
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(user?.id || ''));
  const dbTargetIds = [
    ...(isUuid ? [user.id] : []),
    ...(user?.role === 'admin' ? [ADMIN_FALLBACK_UUID] : [])
  ];
  const memTargetIds = [user?.id, ...(user?.role === 'admin' ? [ADMIN_FALLBACK_UUID, 'admin-global'] : [])];

  notificationsStore.forEach((n) => {
    if (n.id === notifId && memTargetIds.includes(n.user_id)) {
      n.is_read = true;
    }
  });
  if (dbTargetIds.length > 0) {
    try {
      await supabase
        .from(DB_TABLES.NOTIFICATIONS)
        .update({ [NOTIFICATIONS_FIELDS.IS_READ]: true })
        .eq(NOTIFICATIONS_FIELDS.ID, notifId)
        .in(NOTIFICATIONS_FIELDS.USER_ID, dbTargetIds);
    } catch (err) {}
  }
};

export const markAllNotificationsRead = async (user) => {
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(user?.id || ''));
  const dbTargetIds = [
    ...(isUuid ? [user.id] : []),
    ...(user?.role === 'admin' ? [ADMIN_FALLBACK_UUID] : [])
  ];
  const memTargetIds = [user?.id, ...(user?.role === 'admin' ? [ADMIN_FALLBACK_UUID, 'admin-global'] : [])];

  notificationsStore.forEach((n) => {
    if (memTargetIds.includes(n.user_id)) {
      n.is_read = true;
    }
  });
  if (dbTargetIds.length > 0) {
    try {
      await supabase
        .from(DB_TABLES.NOTIFICATIONS)
        .update({ [NOTIFICATIONS_FIELDS.IS_READ]: true })
        .in(NOTIFICATIONS_FIELDS.USER_ID, dbTargetIds);
    } catch (err) {}
  }
};
