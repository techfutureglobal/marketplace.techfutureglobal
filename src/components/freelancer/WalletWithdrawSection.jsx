// ==============================================================================
// Freelancer Component: Multi-Balance Wallet, Withdrawal & Ledger Section
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// Strictly enforces 10% Compulsory Promotion Contribution Deduction.
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { useNotification } from '../../context/NotificationContext.jsx';
import { TableSkeleton } from '../common/Skeleton.jsx';
import { EmptyState } from '../common/EmptyState.jsx';
import { Wallet, ArrowDownRight, Clock, CheckCircle, AlertTriangle, ShieldCheck } from 'lucide-react';
import { PLATFORM_CONFIG } from '../../config/dbConfig.js';

export const WalletWithdrawSection = ({ onWithdrawalSuccess }) => {
  const { showToast, showAlertModal } = useNotification();
  const [walletData, setWalletData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [paymentMethod, setPaymentMethod] = useState('bkash');
  const [accountNumber, setAccountNumber] = useState('');
  const [amount, setAmount] = useState('200');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchWallet = async () => {
    try {
      const res = await api.getWalletSummary();
      if (res.success) {
        setWalletData(res);
      }
    } catch (err) {
      console.warn('[Wallet] Failed to load summary:', err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWallet();
  }, []);

  const withdrawable = Number(walletData?.wallet?.withdrawable_balance || 0);
  const reqAmount = Number(parseFloat(amount || '0').toFixed(2));
  const contributionPercent = Number(walletData?.config?.contribution_percent || 10.00);
  const contributionAmount = Number(((reqAmount * contributionPercent) / 100).toFixed(2));
  const netPayout = Number((reqAmount - contributionAmount).toFixed(2));
  const minWithdrawal = Number(walletData?.config?.min_withdrawal || 200.00);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!accountNumber || !amount) {
      showToast('Please provide your mobile number and withdrawal amount.', 'warning');
      return;
    }

    if (reqAmount < minWithdrawal) {
      showToast(`Minimum withdrawal limit is ৳${minWithdrawal}.`, 'warning');
      return;
    }

    if (reqAmount > withdrawable) {
      showToast(`Insufficient balance. Your withdrawable balance is ৳${withdrawable.toFixed(2)}.`, 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.requestWithdrawal({
        payment_method: paymentMethod,
        account_number: accountNumber.trim(),
        amount: reqAmount
      });

      if (res.success) {
        showAlertModal({
          title: 'Withdrawal Request Submitted',
          message: `Your request #${res.withdrawal.withdrawal_code} for Net ৳${res.withdrawal.net_payout.toFixed(2)} via ${paymentMethod.toUpperCase()} has been submitted. ৳${res.withdrawal.contribution_amount.toFixed(2)} was retained as 10% promotion contribution.`,
          type: 'success'
        }).then(() => {
          fetchWallet();
          if (onWithdrawalSuccess) onWithdrawalSuccess();
        });
      }
    } catch (err) {
      showAlertModal({
        title: 'Withdrawal Error',
        message: err.message || 'Unable to process withdrawal request.',
        type: 'danger'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded space-y-4">
        <TableSkeleton rows={4} cols={4} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Withdrawal Form Card */}
      <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-gray-800 gap-2">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Wallet className="w-5 h-5 text-teal-700 dark:text-teal-400" />
              Cashout via Mobile Banking
            </h3>
            <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
              Available for bKash, Nagad, Rocket and Upay personal accounts in Bangladesh
            </p>
          </div>
          <div className="px-3 py-1 rounded bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 text-xs font-bold">
            Withdrawable: ৳{withdrawable.toFixed(2)}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                Payout Gateway *
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3 py-2.5 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-600"
              >
                <option value="bkash">bKash Personal</option>
                <option value="nagad">Nagad Personal</option>
                <option value="rocket">Rocket Personal</option>
                <option value="upay">Upay Personal</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                Account Mobile Number *
              </label>
              <input
                type="text"
                required
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full px-3 py-2.5 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-600"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider">
                  Amount (BDT) *
                </label>
                <span className="text-[10px] text-slate-400">Min: ৳{minWithdrawal}</span>
              </div>
              <input
                type="number"
                min={minWithdrawal}
                step={10}
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="200"
                className="w-full px-3 py-2.5 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-600"
              />
            </div>
          </div>

          {/* 10% Compulsory Promotion Contribution Deduction Breakdown */}
          <div className="p-4 rounded-lg border border-teal-200 dark:border-teal-900 bg-teal-50/50 dark:bg-teal-950/30 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-600 dark:text-gray-400">Requested Amount:</span>
              <span className="font-bold text-slate-900 dark:text-white">৳{reqAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-teal-800 dark:text-teal-300 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Compulsory Promotion Contribution ({contributionPercent}%):
              </span>
              <span className="font-bold text-teal-800 dark:text-teal-300">- ৳{contributionAmount.toFixed(2)}</span>
            </div>
            <div className="pt-2 border-t border-teal-200 dark:border-teal-800 flex justify-between items-baseline text-sm">
              <span className="font-bold text-slate-900 dark:text-white">Net Payout to Your Wallet:</span>
              <span className="text-xl font-black text-emerald-700 dark:text-emerald-400 font-mono">
                ৳{netPayout.toFixed(2)}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || withdrawable < minWithdrawal || reqAmount > withdrawable}
            className="w-full py-3 rounded text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
          >
            <ArrowDownRight className="w-4 h-4" />
            <span>{isSubmitting ? 'Processing Request...' : `Submit Withdrawal for Net ৳${netPayout.toFixed(2)}`}</span>
          </button>
        </form>
      </div>

      {/* Withdrawal Requests History */}
      <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg shadow-sm overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-gray-800">
          <h4 className="text-base font-bold text-slate-900 dark:text-white">
            Withdrawal History
          </h4>
          <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
            Track status of cashouts and transaction references
          </p>
        </div>

        {(!walletData?.withdrawals || walletData.withdrawals.length === 0) ? (
          <div className="p-8">
            <EmptyState
              title="No withdrawal history"
              description="Your processed cashout transactions will appear here."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-gray-950 border-b border-slate-200 dark:border-gray-800 text-xs font-bold text-slate-600 dark:text-gray-400 uppercase tracking-wider">
                  <th className="p-4">Withdrawal ID</th>
                  <th className="p-4">Method / Account</th>
                  <th className="p-4">Requested</th>
                  <th className="p-4">Contribution (10%)</th>
                  <th className="p-4">Net Payout</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
                {walletData.withdrawals.map(w => {
                  let badge = 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
                  if (w.status === 'approved') badge = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';
                  if (w.status === 'rejected') badge = 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300';

                  return (
                    <tr key={w.id} className="hover:bg-slate-50 dark:hover:bg-gray-800/40 transition-colors">
                      <td className="p-4 font-mono font-bold text-xs text-slate-900 dark:text-white">
                        #{w.withdrawal_code}
                      </td>
                      <td className="p-4">
                        <span className="font-bold text-xs uppercase text-teal-700 dark:text-teal-400">
                          {w.payment_method}
                        </span>
                        <div className="text-xs font-mono text-slate-500">{w.account_number}</div>
                      </td>
                      <td className="p-4 text-slate-700 dark:text-gray-300">
                        ৳{Number(w.requested_amount).toFixed(2)}
                      </td>
                      <td className="p-4 text-teal-700 dark:text-teal-400 text-xs">
                        ৳{Number(w.contribution_amount).toFixed(2)}
                      </td>
                      <td className="p-4 font-bold text-emerald-700 dark:text-emerald-400">
                        ৳{Number(w.net_payout).toFixed(2)}
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 text-xs font-bold rounded uppercase ${badge}`}>
                          {w.status}
                        </span>
                        {w.transaction_ref && (
                          <div className="text-[10px] font-mono text-slate-400 mt-1">
                            Ref: {w.transaction_ref}
                          </div>
                        )}
                      </td>
                      <td className="p-4 text-xs text-slate-500">
                        {new Date(w.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Immutable Wallet Ledger Audit Trail */}
      <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg shadow-sm overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-gray-800">
          <h4 className="text-base font-bold text-slate-900 dark:text-white">
            Immutable Transaction Ledger
          </h4>
          <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
            Every balance alteration is recorded with an idempotency key and balance trail
          </p>
        </div>

        {(!walletData?.transactions || walletData.transactions.length === 0) ? (
          <div className="p-8">
            <EmptyState
              title="No ledger entries"
              description="Transactions and earnings will appear here."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-gray-950 border-b border-slate-200 dark:border-gray-800 text-slate-600 dark:text-gray-400 uppercase tracking-wider font-bold">
                  <th className="p-3">Type</th>
                  <th className="p-3">Balance Category</th>
                  <th className="p-3">Amount (BDT)</th>
                  <th className="p-3">Before / After</th>
                  <th className="p-3">Description</th>
                  <th className="p-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
                {walletData.transactions.map(t => (
                  <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-gray-800/40">
                    <td className="p-3">
                      <span className={`px-2 py-0.5 font-bold rounded uppercase ${
                        t.transaction_type === 'credit'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : t.transaction_type === 'debit'
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      }`}>
                        {t.transaction_type}
                      </span>
                    </td>
                    <td className="p-3 font-semibold uppercase text-slate-600 dark:text-gray-400">
                      {t.balance_type}
                    </td>
                    <td className="p-3 font-bold text-slate-900 dark:text-white">
                      ৳{Number(t.amount).toFixed(2)}
                    </td>
                    <td className="p-3 font-mono text-slate-500">
                      ৳{Number(t.balance_before).toFixed(2)} → ৳{Number(t.balance_after).toFixed(2)}
                    </td>
                    <td className="p-3 text-slate-700 dark:text-gray-300 max-w-sm truncate">
                      {t.description}
                    </td>
                    <td className="p-3 text-slate-400">
                      {new Date(t.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
