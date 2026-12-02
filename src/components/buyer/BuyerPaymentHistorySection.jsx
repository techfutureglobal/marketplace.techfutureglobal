// ==============================================================================
// Buyer Component: Payment History Section
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { TableSkeleton } from '../common/Skeleton.jsx';
import { EmptyState } from '../common/EmptyState.jsx';
import { CheckCircle, Clock, XCircle, CreditCard } from 'lucide-react';

export const BuyerPaymentHistorySection = () => {
  const [payments, setPayments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchPayments = async () => {
    try {
      const res = await api.getMyPayments();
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

  return (
    <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg shadow-sm overflow-hidden">
      <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-gray-800">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
          Payment Transactions
        </h3>
        <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
          History of all mobile banking submissions and verification logs
        </p>
      </div>

      {isLoading ? (
        <div className="p-6">
          <TableSkeleton rows={3} cols={5} />
        </div>
      ) : payments.length === 0 ? (
        <div className="p-8">
          <EmptyState
            title="No payment submissions found"
            description="When you fund campaigns via bKash, Nagad, Rocket or Upay, transactions will appear here."
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-gray-950 border-b border-slate-200 dark:border-gray-800 text-xs font-bold text-slate-600 dark:text-gray-400 uppercase tracking-wider">
                <th className="p-4">Order Code</th>
                <th className="p-4">Method</th>
                <th className="p-4">Sender Mobile</th>
                <th className="p-4">Transaction ID (TrxID)</th>
                <th className="p-4">Amount (BDT)</th>
                <th className="p-4">Status</th>
                <th className="p-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
              {payments.map(p => {
                let badge = 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
                if (p.status === 'approved') badge = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';
                if (p.status === 'rejected') badge = 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300';

                return (
                  <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-gray-800/40 transition-colors">
                    <td className="p-4 font-mono font-bold text-xs text-slate-900 dark:text-white">
                      #{p.order_code}
                    </td>
                    <td className="p-4 uppercase text-xs font-bold text-teal-700 dark:text-teal-400">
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
                    <td className="p-4 text-xs text-slate-500 dark:text-gray-400">
                      {new Date(p.created_at).toLocaleString()}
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
