// ==============================================================================
// Buyer Order & Payment Management Controller
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// ==============================================================================

import { v4 as uuidv4 } from 'uuid';
import { memoryStore } from './authController.js';
import { supabase } from '../config/db.js';
import { DB_TABLES } from '../../src/config/dbFields.js';
import { processProofDecision } from '../config/proofEngine.js';
import { scanUrlWithVirusTotal } from '../config/urlScanner.js';
import { notifyAllAdmins } from '../config/notificationHelper.js';

// In-memory store for orders and payments
export const ordersStore = {
  orders: [],
  payments: [],
  rates: [
    { id: '1', platform: 'facebook', task_type: 'Page Follow / Like', buyer_unit_price: 1.50, freelancer_reward: 0.90, min_quantity: 20, max_quantity: 20000, is_active: true },
    { id: '2', platform: 'facebook', task_type: 'Post Like & Reaction', buyer_unit_price: 0.80, freelancer_reward: 0.50, min_quantity: 25, max_quantity: 50000, is_active: true },
    { id: '3', platform: 'facebook', task_type: 'Post Share (Public)', buyer_unit_price: 2.50, freelancer_reward: 1.60, min_quantity: 10, max_quantity: 10000, is_active: true },
    { id: '4', platform: 'facebook', task_type: 'Custom Comment (20+ words)', buyer_unit_price: 3.00, freelancer_reward: 2.00, min_quantity: 10, max_quantity: 5000, is_active: true },
    { id: '5', platform: 'youtube', task_type: 'Channel Subscribe', buyer_unit_price: 2.20, freelancer_reward: 1.40, min_quantity: 20, max_quantity: 25000, is_active: true },
    { id: '6', platform: 'youtube', task_type: 'Watch 3 Min + Like', buyer_unit_price: 2.80, freelancer_reward: 1.80, min_quantity: 15, max_quantity: 20000, is_active: true },
    { id: '7', platform: 'tiktok', task_type: 'Profile Follow', buyer_unit_price: 1.20, freelancer_reward: 0.75, min_quantity: 25, max_quantity: 30000, is_active: true },
    { id: '8', platform: 'tiktok', task_type: 'Video Like & Favorite', buyer_unit_price: 0.80, freelancer_reward: 0.50, min_quantity: 30, max_quantity: 50000, is_active: true },
    { id: '9', platform: 'whatsapp', task_type: 'Channel Follow', buyer_unit_price: 1.60, freelancer_reward: 1.00, min_quantity: 20, max_quantity: 20000, is_active: true },
    { id: '10', platform: 'other', task_type: 'App Install & 5-Star Review', buyer_unit_price: 15.00, freelancer_reward: 10.00, min_quantity: 5, max_quantity: 2000, is_active: true }
  ],
  paymentMethods: [
    { code: 'bkash', name: 'bKash Personal', account_type: 'personal', account_number: '01844288015', instructions: 'Send Money to our personal bKash number. Copy Transaction ID (TrxID).', is_active: true },
    { code: 'nagad', name: 'Nagad Personal', account_type: 'personal', account_number: '01844288015', instructions: 'Send Money to our Nagad wallet. Save the 8-character Transaction ID.', is_active: true },
    { code: 'rocket', name: 'Rocket Personal', account_type: 'personal', account_number: '01844288015-8', instructions: 'Send Money using the 12-digit number including check digit.', is_active: true },
    { code: 'upay', name: 'Upay Personal', account_type: 'personal', account_number: '01844288015', instructions: 'Send Money using Upay app or USSD *268#.', is_active: true }
  ]
};

/**
 * Get Available Platform Rates for Order Calculation
 */
export const getRates = (req, res) => {
  return res.status(200).json({
    success: true,
    rates: ordersStore.rates.filter(r => r.is_active)
  });
};

/**
 * Get Active Payment Gateways
 */
export const getPaymentMethods = (req, res) => {
  return res.status(200).json({
    success: true,
    payment_methods: ordersStore.paymentMethods.filter(p => p.is_active)
  });
};

/**
 * Create Buyer Order
 */
export const createOrder = async (req, res, next) => {
  try {
    const buyerId = req.user.id;
    const { platform, task_type, target_link, image_url, quantity, non_refundable_consent, notes } = req.body;

    if (!platform || !task_type || !target_link || !quantity) {
      return res.status(400).json({
        success: false,
        message: 'Platform, Task Type, Target Link, and Quantity are required.'
      });
    }

    if (!non_refundable_consent) {
      return res.status(400).json({
        success: false,
        message: 'You must acknowledge and agree to the non-refundable digital service policy.'
      });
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

    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be a valid positive number.'
      });
    }

    // Lookup rate
    const rate = ordersStore.rates.find(
      r => r.platform.toLowerCase() === platform.toLowerCase() && r.task_type.toLowerCase() === task_type.toLowerCase()
    );

    if (!rate) {
      return res.status(400).json({
        success: false,
        message: 'The selected platform and task type rate could not be found.'
      });
    }

    if (qty < 10) {
      return res.status(400).json({
        success: false,
        message: 'Quantity for this task must be at least 10.'
      });
    }

    const unit_price = Number(rate.buyer_unit_price);
    const total_amount = Number((qty * unit_price).toFixed(2));
    const orderId = uuidv4();
    const orderCode = 'ORD-' + Math.floor(100000 + Math.random() * 900000);

    const newOrder = {
      id: orderId,
      order_code: orderCode,
      buyer_id: buyerId,
      platform,
      task_type,
      target_link,
      quantity: qty,
      unit_price,
      total_amount,
      completed_quantity: 0,
      remaining_quantity: qty,
      status: 'pending_payment',
      notes: notes || '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    // Persist to Primary Supabase DB (buyer_orders)
    const { error: dbOrderErr } = await supabase
      .from(DB_TABLES.BUYER_ORDERS)
      .insert([newOrder]);

    if (dbOrderErr) {
      console.error('[DB buyer_orders insert error]', dbOrderErr.message);
      return res.status(500).json({
        success: false,
        message: 'Unable to save order to database. Please try again.'
      });
    }

    ordersStore.orders.unshift({ ...newOrder, image_url: image_url || '' });

    await notifyAllAdmins({
      title: `New Buyer Job Posted [Job ID: #${orderCode}]`,
      message: `[Job ID: #${orderCode}] Buyer @${req.user.username} posted a ${platform} (${task_type}) job (Qty: ${qty}, Total: ৳${total_amount.toFixed(2)}).`,
      link: '/admin',
      type: 'buyer_order_created'
    });

    // Update buyer profile stats in memory and DB
    if (memoryStore.profiles[buyerId]) {
      memoryStore.profiles[buyerId].orders_count = (memoryStore.profiles[buyerId].orders_count || 0) + 1;
      supabase
        .from(DB_TABLES.BUYER_PROFILES)
        .update({ orders_count: memoryStore.profiles[buyerId].orders_count })
        .eq('user_id', buyerId)
        .then(() => {});
    }

    return res.status(201).json({
      success: true,
      message: `Order #${orderCode} created successfully! Please complete payment to activate your campaign.`,
      order: newOrder,
      payment_instructions: ordersStore.paymentMethods.filter(p => p.is_active)
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Submit Payment for an Order
 */
export const submitPayment = async (req, res, next) => {
  try {
    const buyerId = req.user.id;
    const { order_id, payment_method, sender_number, transaction_id, amount } = req.body;

    if (!order_id || !payment_method || !sender_number || !transaction_id || !amount) {
      return res.status(400).json({
        success: false,
        message: 'Order ID, Payment Method, Sender Mobile, and Transaction ID are required.'
      });
    }

    let order = ordersStore.orders.find(o => o.id === order_id && o.buyer_id === buyerId);
    if (!order) {
      const { data: dbOrder } = await supabase
        .from(DB_TABLES.BUYER_ORDERS)
        .select('*')
        .eq('id', order_id)
        .eq('buyer_id', buyerId)
        .maybeSingle();
      if (dbOrder) {
        order = dbOrder;
        ordersStore.orders.unshift(dbOrder);
      }
    }
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found or you do not have permission to access it.'
      });
    }

    // Idempotency check: duplicate TrxID prevention (memory + DB)
    const cleanTrx = transaction_id.toLowerCase().trim();
    let existingPayment = ordersStore.payments.find(
      p => p.transaction_id.toLowerCase().trim() === cleanTrx
    );
    if (!existingPayment) {
      const { data: dbExistingPay } = await supabase
        .from(DB_TABLES.ORDER_PAYMENTS)
        .select('id')
        .ilike('transaction_id', cleanTrx)
        .maybeSingle();
      if (dbExistingPay) existingPayment = dbExistingPay;
    }
    if (existingPayment) {
      return res.status(409).json({
        success: false,
        message: 'This Transaction ID (TrxID) has already been submitted. Please check your payment details or contact support.'
      });
    }

    const paymentId = uuidv4();
    const idempotencyKey = `PAY-${transaction_id.toUpperCase()}-${Date.now()}`;

    const dbPaymentRow = {
      id: paymentId,
      order_id: order.id,
      buyer_id: buyerId,
      payment_method,
      sender_number,
      transaction_id: transaction_id.trim(),
      amount: Number(amount),
      status: 'pending',
      idempotency_key: idempotencyKey,
      admin_notes: '',
      created_at: new Date().toISOString()
    };

    const { error: dbPayErr } = await supabase
      .from(DB_TABLES.ORDER_PAYMENTS)
      .insert([dbPaymentRow]);

    if (dbPayErr) {
      console.error('[DB order_payments insert error]', dbPayErr.message);
      return res.status(500).json({
        success: false,
        message: 'Unable to save payment record to database. Please try again.'
      });
    }

    const newPayment = {
      ...dbPaymentRow,
      order_code: order.order_code
    };

    ordersStore.payments.unshift(newPayment);

    await notifyAllAdmins({
      title: 'New Buyer Payment Submitted',
      message: `Buyer @${req.user.username} submitted ${payment_method} payment (TrxID: ${transaction_id.trim()}, ৳${Number(amount).toFixed(2)}) for Order #${order.order_code}.`,
      link: '/admin',
      type: 'buyer_payment_submitted'
    });

    return res.status(201).json({
      success: true,
      message: `Payment submitted for Order #${order.order_code}. Admin will verify your transaction shortly.`,
      payment: newPayment
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get Buyer Orders (Read directly from Primary Supabase DB)
 */
export const getMyOrders = async (req, res, next) => {
  try {
    const buyerId = req.user.id;
    const { status } = req.query;

    let query = supabase
      .from(DB_TABLES.BUYER_ORDERS)
      .select('*')
      .eq('buyer_id', buyerId)
      .order('created_at', { ascending: false });

    if (status && status !== 'all') {
      query = query.eq('status', status);
    }

    const { data: dbOrders, error: dbErr } = await query;
    const { data: dbPayments } = await supabase
      .from(DB_TABLES.ORDER_PAYMENTS)
      .select('*')
      .eq('buyer_id', buyerId)
      .order('created_at', { ascending: false });

    let list = !dbErr && dbOrders ? dbOrders : ordersStore.orders.filter(o => o.buyer_id === buyerId);
    if (dbErr && status && status !== 'all') {
      list = list.filter(o => o.status === status);
    }

    const paymentsList = dbPayments || ordersStore.payments.filter(p => p.buyer_id === buyerId);

    // Attach associated payment if any
    const enriched = list.map(order => {
      const payment = paymentsList.find(p => p.order_id === order.id);
      const progress_percentage = order.quantity > 0
        ? Math.min(100, Math.round((order.completed_quantity / order.quantity) * 100))
        : 0;

      return {
        ...order,
        progress_percentage,
        payment: payment || null
      };
    });

    return res.status(200).json({
      success: true,
      orders: enriched
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get Buyer Payment History (Read directly from Primary Supabase DB)
 */
export const getMyPayments = async (req, res, next) => {
  try {
    const buyerId = req.user.id;
    const { data: dbPayments, error: dbErr } = await supabase
      .from(DB_TABLES.ORDER_PAYMENTS)
      .select('*')
      .eq('buyer_id', buyerId)
      .order('created_at', { ascending: false });

    const { data: dbOrders } = await supabase
      .from(DB_TABLES.BUYER_ORDERS)
      .select('id, order_code')
      .eq('buyer_id', buyerId);

    const rawList = !dbErr && dbPayments ? dbPayments : ordersStore.payments.filter(p => p.buyer_id === buyerId);
    const list = rawList.map(p => {
      const ord = (dbOrders || []).find(o => o.id === p.order_id);
      return {
        ...p,
        order_code: p.order_code || ord?.order_code || ''
      };
    });

    return res.status(200).json({
      success: true,
      payments: list
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get Submitted Proofs for Buyer's Campaigns (Primary Approval Queue)
 */
export const getBuyerProofs = async (req, res, next) => {
  try {
    const buyerId = req.user.id;
    const { data: myTasks } = await supabase
      .from(DB_TABLES.PROMOTION_TASKS)
      .select('id, task_code, order_id, title, reward_per_task')
      .eq('creator_id', buyerId);

    if (!myTasks || myTasks.length === 0) {
      return res.status(200).json({ success: true, proofs: [] });
    }

    const taskIds = myTasks.map(t => t.id);
    const { data: dbProofs } = await supabase
      .from(DB_TABLES.TASK_PROOFS)
      .select('*')
      .in('task_id', taskIds)
      .order('created_at', { ascending: false });

    const { data: myOrders } = await supabase
      .from(DB_TABLES.BUYER_ORDERS)
      .select('id, order_code')
      .eq('buyer_id', buyerId);

    const { data: dbUsers } = await supabase
      .from(DB_TABLES.USERS)
      .select('id, username');

    const enriched = (dbProofs || []).map(p => {
      const task = myTasks.find(t => t.id === p.task_id);
      const order = task?.order_id ? (myOrders || []).find(o => o.id === task.order_id) : null;
      const usr = (dbUsers || memoryStore.users).find(u => u.id === p.freelancer_id);

      return {
        ...p,
        order_code: order?.order_code || task?.task_code || '',
        task_title: task?.title || 'Micro Job',
        freelancer_username: usr?.username || 'Freelancer',
        reward_amount: task?.reward_per_task || 0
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
 * Buyer Approves or Rejects a Submitted Proof for Their Own Campaign
 */
export const verifyBuyerProof = async (req, res, next) => {
  try {
    const { proofId } = req.params;
    const { action, feedback } = req.body;
    const result = await processProofDecision({
      proofId,
      action,
      feedback,
      actorUser: req.user,
      isBuyer: true,
      ip: req.ip || '127.0.0.1'
    });
    return res.status(result.status).json(result.body);
  } catch (err) {
    next(err);
  }
};
