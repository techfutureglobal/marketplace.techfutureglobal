// ==============================================================================
// Admin Component: Withdrawal Processing & Payout Auditing (100% English UI)
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { useNotification } from '../../context/NotificationContext.jsx';
import { TableSkeleton } from '../common/Skeleton.jsx';
import { EmptyState } from '../common/EmptyState.jsx';
import { Check, X, ArrowDownRight, Smartphone, ShieldCheck } from 'lucide-react';

export const WithdrawalManagementSection = () => {
  const { showToast, showConfirmModal } = useNotification();
  const [withdrawals, setWithdrawals] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchWithdrawals = async () => {
    setIsLoading(true);
    try {
      const res = await api.getAllWithdrawals();
      if (res.success) setWithdrawals(res.withdrawals || []);
    } catch (err) {
      setWithdrawals([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWithdrawals();
  }, []);

  const handleProcess = async (withdrawalId, action, code, netPayout) => {
    const isApprove = action === 'approve';
    const confirmed = await showConfirmModal({
      title: `${isApprove ? 'Confirm Payout Dispatch' : 'Reject Withdrawal Request'}`,
      message: `Are you sure you want to mark withdrawal #${code} as ${action.toUpperCase()} for Net ৳${netPayout}? ${
        !isApprove ? 'The requested funds will be reversed back into the earner balance via an immutable ledger reversal.' : ''
      }`,
      type: isApprove ? 'success' : 'danger'
    });

    if (!confirmed) return;

    try {
      const res = await api.processWithdrawal(withdrawalId, {
        action,
        transaction_ref: `MBL-${Math.random().toString(36).substring(2, 8).toUpperCase()}`
      });

      if (res.success) {
        showToast(res.message, 'success');
        fetchWithdrawals();
      }
    } catch (err) {
      showToast(err.message || 'Processing failed.', 'danger');
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg shadow-sm overflow-hidden">
      <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-gray-800">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
          Freelancer Payout & Cashout Queue
        </h3>
        <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
          Process approved mobile banking withdrawals and track 10% compulsory promotion contributions
        </p>
      </div>

      {isLoading ? (
        <div className="p-6">
          <TableSkeleton rows={4} cols={7} />
        </div>
      ) : withdrawals.length === 0 ? (
        <div className="p-8">
          <EmptyState
            title="No cashout requests pending"
            description="All withdrawal requests have been reviewed and processed."
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-gray-950 border-b border-slate-200 dark:border-gray-800 text-xs font-bold text-slate-600 dark:text-gray-400 uppercase tracking-wider">
                <th className="p-4">Withdrawal ID</th>
                <th className="p-4">User</th>
                <th className="p-4">Gateway & Account</th>
                <th className="p-4">Requested</th>
                <th className="p-4">Contribution (10%)</th>
                <th className="p-4">Net Payout</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
              {withdrawals.map(w => {
                let badge = 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
                if (w.status === 'approved') badge = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';
                if (w.status === 'rejected') badge = 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300';

                return (
                  <tr key={w.id} className="hover:bg-slate-50 dark:hover:bg-gray-800/40 transition-colors">
                    <td className="p-4 font-mono font-bold text-xs text-slate-900 dark:text-white">
                      #{w.withdrawal_code}
                    </td>

                    <td className="p-4 font-bold text-slate-900 dark:text-white">
                      {w.user_name || 'Freelancer'}
                      <div className="text-[10px] text-slate-400 font-normal">
                        {new Date(w.created_at).toLocaleDateString()}
                      </div>
                    </td>

                    <td className="p-4">
                      <span className="font-bold text-xs uppercase text-teal-700 dark:text-teal-400">
                        {w.payment_method}
                      </span>
                      <div className="text-xs font-mono text-slate-600 dark:text-gray-300">
                        {w.account_number}
                      </div>
                    </td>

                    <td className="p-4 font-mono text-slate-800 dark:text-gray-200">
                      ৳{Number(w.requested_amount).toFixed(2)}
                    </td>

                    <td className="p-4 font-mono text-teal-700 dark:text-teal-400 text-xs font-bold">
                      ৳{Number(w.contribution_amount).toFixed(2)}
                    </td>

                    <td className="p-4 font-bold text-emerald-700 dark:text-emerald-400 font-mono text-base">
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

                    <td className="p-4 text-right">
                      {w.status === 'pending' ? (
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleProcess(w.id, 'approve', w.withdrawal_code, w.net_payout)}
                            className="inline-flex items-center gap-1 px-3 py-1 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded shadow-sm"
                          >
                            <Check className="w-3.5 h-3.5" /> Approve Payout
                          </button>
                          <button
                            type="button"
                            onClick={() => handleProcess(w.id, 'reject', w.withdrawal_code, w.net_payout)}
                            className="inline-flex items-center gap-1 px-3 py-1 text-xs font-bold text-white bg-rose-700 hover:bg-rose-800 rounded shadow-sm"
                          >
                            <X className="w-3.5 h-3.5" /> Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
