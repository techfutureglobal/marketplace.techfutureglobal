// ==============================================================================
// Admin Component: Order & Payment Verification Section (100% English UI)
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { useNotification } from '../../context/NotificationContext.jsx';
import { TableSkeleton } from '../common/Skeleton.jsx';
import { EmptyState } from '../common/EmptyState.jsx';
import { Check, X, Clock, ExternalLink, Search } from 'lucide-react';

export const OrderVerificationSection = () => {
  const { showToast, showConfirmModal } = useNotification();
  const [payments, setPayments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchPayments = async () => {
    setIsLoading(true);
    try {
      const res = await api.getAllPayments();
      if (res.success) setPayments(res.payments || []);
    } catch (err) {
      setPayments([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handleVerify = async (paymentId, action, orderCode) => {
    const isApprove = action === 'approve';
    const confirmed = await showConfirmModal({
      title: `${isApprove ? 'Approve' : 'Reject'} Payment`,
      message: `Are you sure you want to ${action} payment for Order #${orderCode}? ${
        isApprove ? 'This will activate the campaign and auto-publish it to the marketplace.' : 'This will cancel the order.'
      }`,
      type: isApprove ? 'success' : 'danger'
    });

    if (!confirmed) return;

    try {
      const res = await api.verifyPayment(paymentId, { action });
      if (res.success) {
        showToast(res.message, 'success');
        fetchPayments();
      }
    } catch (err) {
      showToast(err.message || 'Operation failed.', 'danger');
    }
  };

  const filteredPayments = payments.filter(p => {
    if (!search.trim()) return true;
    const term = search.trim().toLowerCase();
    return (
      p.order_code?.toLowerCase().includes(term) ||
      p.transaction_id?.toLowerCase().includes(term) ||
      p.sender_number?.toLowerCase().includes(term) ||
      p.payment_method?.toLowerCase().includes(term) ||
      p.status?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg shadow-sm overflow-hidden">
      <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Payment Verification Queue
          </h3>
          <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
            Verify mobile banking Transaction IDs (TrxID) before activating campaigns on the public marketplace
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Order ID (#ORD-...), TrxID..."
            className="w-full pl-8 pr-3 py-1.5 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-teal-600"
          />
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2 pointer-events-none" />
        </div>
      </div>

      {isLoading ? (
        <div className="p-6">
          <TableSkeleton rows={4} cols={6} />
        </div>
      ) : filteredPayments.length === 0 ? (
        <div className="p-8">
          <EmptyState
            title="No payment submissions"
            description="All buyer payments have been audited and verified."
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-gray-950 border-b border-slate-200 dark:border-gray-800 text-xs font-bold text-slate-600 dark:text-gray-400 uppercase tracking-wider">
                <th className="p-4">Order Code</th>
                <th className="p-4">Gateway</th>
                <th className="p-4">Sender Mobile</th>
                <th className="p-4">Transaction ID (TrxID)</th>
                <th className="p-4">Amount (BDT)</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
              {filteredPayments.map(p => {
                let badge = 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
                if (p.status === 'approved') badge = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';
                if (p.status === 'rejected') badge = 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300';

                return (
                  <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-gray-800/40 transition-colors">
                    <td className="p-4 font-mono font-bold text-xs text-slate-900 dark:text-white">
                      #{p.order_code}
                    </td>

                    <td className="p-4 font-bold text-xs uppercase text-teal-700 dark:text-teal-400">
                      {p.payment_method}
                    </td>

                    <td className="p-4 font-mono text-xs text-slate-800 dark:text-gray-300">
                      {p.sender_number}
                    </td>

                    <td className="p-4 font-mono font-bold text-xs text-slate-900 dark:text-white">
                      {p.transaction_id}
                    </td>

                    <td className="p-4 font-bold text-slate-900 dark:text-white">
                      ৳{Number(p.amount).toFixed(2)}
                    </td>

                    <td className="p-4">
                      <span className={`px-2.5 py-1 text-xs font-bold rounded uppercase ${badge}`}>
                        {p.status}
                      </span>
                    </td>

                    <td className="p-4 text-right">
                      {p.status === 'pending' ? (
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleVerify(p.id, 'approve', p.order_code)}
                            className="inline-flex items-center gap-1 px-3 py-1 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded shadow-sm"
                          >
                            <Check className="w-3.5 h-3.5" /> Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleVerify(p.id, 'reject', p.order_code)}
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
