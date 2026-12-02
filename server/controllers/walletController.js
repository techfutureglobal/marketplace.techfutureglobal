// ==============================================================================
// Multi-Balance Wallet, Immutable Ledger & Withdrawal Controller
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Strictly enforces 10% Promotion Contribution Deduction, Idempotency, and Decimal Precision.
// ==============================================================================

import { v4 as uuidv4 } from 'uuid';
import { memoryStore } from './authController.js';
import { PLATFORM_CONFIG } from '../../src/config/dbConfig.js';

export const walletStore = {
  transactions: [
    {
      id: 'tx-init-admin',
      wallet_id: 'admin-wallet-001',
      user_id: 'admin-001',
      transaction_type: 'credit',
      balance_type: 'available',
      amount: 10000.00,
      fee: 0.00,
      balance_before: 0.00,
      balance_after: 10000.00,
      reference_type: 'admin_adjustment',
      reference_id: 'SYSTEM-RESERVE',
      idempotency_key: 'INIT-ADMIN-CAPITAL',
      description: 'Platform liquidity reserve provisioned',
      created_at: new Date().toISOString()
    }
  ],
  withdrawals: []
};

/**
 * Get User Wallet Details with 4 Balances & Ledger Transactions
 */
export const getWalletSummary = (req, res) => {
  const userId = req.user.id;
  const wallet = memoryStore.wallets[userId] || {
    id: uuidv4(),
    user_id: userId,
    promotion_balance: 0.00,
    pending_balance: 0.00,
    available_balance: 0.00,
    withdrawable_balance: 0.00,
    currency: 'BDT'
  };

  const userTxs = walletStore.transactions.filter(t => t.user_id === userId);
  const userWithdrawals = walletStore.withdrawals.filter(w => w.user_id === userId);

  return res.status(200).json({
    success: true,
    wallet,
    transactions: userTxs,
    withdrawals: userWithdrawals,
    config: {
      contribution_percent: PLATFORM_CONFIG.WITHDRAWAL_CONTRIBUTION_PERCENT,
      min_withdrawal: PLATFORM_CONFIG.MIN_WITHDRAWAL,
      currency: PLATFORM_CONFIG.CURRENCY,
      currency_symbol: PLATFORM_CONFIG.CURRENCY_SYMBOL
    }
  });
};

/**
 * Request Withdrawal with 10% Compulsory Promotion Contribution Deduction
 */
export const requestWithdrawal = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { payment_method, account_number, amount, idempotency_key } = req.body;

    if (!payment_method || !account_number || !amount) {
      return res.status(400).json({
        success: false,
        message: 'Payment method, account number, and amount are required.'
      });
    }

    const requestedAmount = Number(parseFloat(amount).toFixed(2));
    const minWithdrawal = PLATFORM_CONFIG.MIN_WITHDRAWAL;

    if (isNaN(requestedAmount) || requestedAmount < minWithdrawal) {
      return res.status(400).json({
        success: false,
        message: `Minimum cashout threshold is ৳${minWithdrawal}.`
      });
    }

    const wallet = memoryStore.wallets[userId];
    if (!wallet) {
      return res.status(404).json({ success: false, message: 'Wallet not found.' });
    }

    const availableToWithdraw = Number(wallet.withdrawable_balance || 0);
    if (availableToWithdraw < requestedAmount) {
      return res.status(400).json({
        success: false,
        message: `Insufficient withdrawable balance. Your withdrawable balance is ৳${availableToWithdraw.toFixed(2)}.`
      });
    }

    // Idempotency check to permanently prevent double submission
    const existingKey = idempotency_key || `WD-${userId}-${requestedAmount}-${Date.now()}`;
    const duplicate = walletStore.withdrawals.find(w => w.idempotency_key === existingKey);
    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: 'A withdrawal request with this key is already being processed.'
      });
    }

    // Mathematical calculations (10% Promotion Contribution)
    const contributionPercent = PLATFORM_CONFIG.WITHDRAWAL_CONTRIBUTION_PERCENT; // 10.00%
    const contributionAmount = Number(((requestedAmount * contributionPercent) / 100).toFixed(2));
    const netPayout = Number((requestedAmount - contributionAmount).toFixed(2));

    const withdrawalId = uuidv4();
    const withdrawalCode = 'WD-' + Math.floor(100000 + Math.random() * 900000);

    // Atomic Balance Deduction
    const balanceBefore = availableToWithdraw;
    wallet.withdrawable_balance = Number((balanceBefore - requestedAmount).toFixed(2));
    if (wallet.available_balance !== undefined) {
      wallet.available_balance = Number((Number(wallet.available_balance) - requestedAmount).toFixed(2));
    }

    // Immutable Ledger Entry 1: Debit Withdrawable Balance
    const ledgerTx = {
      id: uuidv4(),
      wallet_id: wallet.id || uuidv4(),
      user_id: userId,
      transaction_type: 'debit',
      balance_type: 'withdrawable',
      amount: requestedAmount,
      fee: contributionAmount,
      balance_before: balanceBefore,
      balance_after: wallet.withdrawable_balance,
      reference_type: 'withdrawal',
      reference_id: withdrawalCode,
      idempotency_key: existingKey,
      description: `Withdrawal request #${withdrawalCode} via ${payment_method.toUpperCase()} (${account_number}). Net Payout: ৳${netPayout.toFixed(2)}, 10% Contribution: ৳${contributionAmount.toFixed(2)}`,
      created_at: new Date().toISOString()
    };

    walletStore.transactions.unshift(ledgerTx);

    const newWithdrawal = {
      id: withdrawalId,
      withdrawal_code: withdrawalCode,
      user_id: userId,
      wallet_id: wallet.id || uuidv4(),
      user_name: req.user.username,
      payment_method,
      account_number,
      requested_amount: requestedAmount,
      contribution_percent: contributionPercent,
      contribution_amount: contributionAmount,
      net_payout: netPayout,
      status: 'pending',
      transaction_ref: '',
      idempotency_key: existingKey,
      admin_notes: '',
      created_at: new Date().toISOString()
    };

    walletStore.withdrawals.unshift(newWithdrawal);

    return res.status(201).json({
      success: true,
      message: `Withdrawal request #${withdrawalCode} placed successfully! You will receive Net ৳${netPayout.toFixed(2)} on ${payment_method.toUpperCase()} after admin approval.`,
      withdrawal: newWithdrawal,
      new_balance: wallet.withdrawable_balance
    });
  } catch (err) {
    next(err);
  }
};
