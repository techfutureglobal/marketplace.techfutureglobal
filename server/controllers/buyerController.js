// ==============================================================================
// Buyer Order & Payment Management Controller
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// ==============================================================================

import { v4 as uuidv4 } from 'uuid';
import { memoryStore } from './authController.js';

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

    if (qty < rate.min_quantity || qty > rate.max_quantity) {
      return res.status(400).json({
        success: false,
        message: `Quantity for this task must be between ${rate.min_quantity} and ${rate.max_quantity}.`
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
      image_url: image_url || '',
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

    ordersStore.orders.unshift(newOrder);

    // Update buyer profile stats
    if (memoryStore.profiles[buyerId]) {
      memoryStore.profiles[buyerId].orders_count = (memoryStore.profiles[buyerId].orders_count || 0) + 1;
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

    const order = ordersStore.orders.find(o => o.id === order_id && o.buyer_id === buyerId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found or you do not have permission to access it.'
      });
    }

    // Idempotency check: duplicate TrxID prevention
    const existingPayment = ordersStore.payments.find(
      p => p.transaction_id.toLowerCase().trim() === transaction_id.toLowerCase().trim()
    );
    if (existingPayment) {
      return res.status(409).json({
        success: false,
        message: 'This Transaction ID (TrxID) has already been submitted. Please check your payment details or contact support.'
      });
    }

    const paymentId = uuidv4();
    const idempotencyKey = `PAY-${transaction_id.toUpperCase()}-${Date.now()}`;

    const newPayment = {
      id: paymentId,
      order_id: order.id,
      order_code: order.order_code,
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

    ordersStore.payments.unshift(newPayment);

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
 * Get Buyer Orders
 */
export const getMyOrders = (req, res) => {
  const buyerId = req.user.id;
  const { status } = req.query;

  let list = ordersStore.orders.filter(o => o.buyer_id === buyerId);
  if (status && status !== 'all') {
    list = list.filter(o => o.status === status);
  }

  // Attach associated payment if any
  const enriched = list.map(order => {
    const payment = ordersStore.payments.find(p => p.order_id === order.id);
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
};

/**
 * Get Buyer Payment History
 */
export const getMyPayments = (req, res) => {
  const buyerId = req.user.id;
  const list = ordersStore.payments.filter(p => p.buyer_id === buyerId);

  return res.status(200).json({
    success: true,
    payments: list
  });
};
