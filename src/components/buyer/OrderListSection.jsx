// ==============================================================================
// Buyer Component: Order List & Tracking Section
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// Realtime Progress Bar: Completed / Ordered * 100
// ==============================================================================

import React, { useState } from 'react';
import { TableSkeleton } from '../common/Skeleton.jsx';
import { EmptyState } from '../common/EmptyState.jsx';
import { ExternalLink, CreditCard, CheckCircle, Clock, AlertCircle } from 'lucide-react';

export const OrderListSection = ({ orders = [], isLoading = false, onPayClick }) => {
  const [filterStatus, setFilterStatus] = useState('all');

  const filteredOrders = filterStatus === 'all'
    ? orders
    : orders.filter(o => o.status === filterStatus);

  return (
    <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg shadow-sm overflow-hidden">
      <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            My Campaigns & Order History
          </h3>
          <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
            Track engagement progress and payment confirmation in real time
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
          {[
            { id: 'all', label: 'All Orders' },
            { id: 'pending_payment', label: 'Pending Payment' },
            { id: 'active', label: 'Active' },
            { id: 'completed', label: 'Completed' },
            { id: 'cancelled', label: 'Cancelled' }
          ].map(f => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterStatus(f.id)}
              className={`px-3 py-1.5 rounded transition-colors ${
                filterStatus === f.id
                  ? 'bg-teal-700 text-white'
                  : 'bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300 hover:bg-slate-200 dark:hover:bg-gray-700'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="p-6">
          <TableSkeleton rows={4} cols={5} />
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="p-8">
          <EmptyState
            title="No orders found"
            description="You have no campaigns matching the selected status."
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-gray-950 border-b border-slate-200 dark:border-gray-800 text-xs font-bold text-slate-600 dark:text-gray-400 uppercase tracking-wider">
                <th className="p-4">Order ID</th>
                <th className="p-4">Platform / Task</th>
                <th className="p-4">Target Link</th>
                <th className="p-4">Quantity & Progress</th>
                <th className="p-4">Total (BDT)</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
              {filteredOrders.map(order => {
                const progress = order.quantity > 0
                  ? Math.min(100, Math.round((order.completed_quantity / order.quantity) * 100))
                  : 0;

                const paymentSubmitted = !!order.payment;

                let statusBadgeClass = 'bg-slate-100 text-slate-800 dark:bg-gray-800 dark:text-gray-300';
                if (order.status === 'active') {
                  statusBadgeClass = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';
                } else if (order.status === 'completed') {
                  statusBadgeClass = 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300';
                } else if (order.status === 'pending_payment') {
                  statusBadgeClass = 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
                } else if (order.status === 'cancelled') {
                  statusBadgeClass = 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300';
                }

                return (
                  <tr key={order.id} className="hover:bg-slate-50 dark:hover:bg-gray-800/40 transition-colors">
                    <td className="p-4 font-mono font-bold text-xs text-slate-900 dark:text-white">
                      #{order.order_code}
                      <div className="text-[10px] text-slate-400 font-normal">
                        {new Date(order.created_at).toLocaleDateString()}
                      </div>
                    </td>

                    <td className="p-4">
                      <div className="font-semibold text-slate-900 dark:text-gray-100">
                        {order.task_type}
                      </div>
                      <span className="text-[11px] font-bold uppercase text-teal-700 dark:text-teal-400">
                        {order.platform}
                      </span>
                    </td>

                    <td className="p-4 max-w-xs">
                      <a
                        href={order.target_link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-sky-600 dark:text-sky-400 hover:underline truncate max-w-[200px]"
                      >
                        <span className="truncate">{order.target_link}</span>
                        <ExternalLink className="w-3 h-3 flex-shrink-0" />
                      </a>
                    </td>

                    <td className="p-4 min-w-[180px]">
                      <div className="flex justify-between text-xs font-semibold mb-1">
                        <span>Completed: {order.completed_quantity} / {order.quantity}</span>
                        <span className="text-teal-700 dark:text-teal-400">{progress}%</span>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-gray-800 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-teal-700 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <div className="mt-1 flex justify-between text-[10px] text-slate-500 dark:text-gray-400">
                        <span>Ordered: {order.quantity}</span>
                        <span>Remaining: {order.remaining_quantity}</span>
                      </div>
                    </td>

                    <td className="p-4 font-bold text-slate-900 dark:text-white">
                      ৳{Number(order.total_amount).toFixed(2)}
                    </td>

                    <td className="p-4 space-y-1">
                      <div>
                        <span className={`px-2.5 py-1 text-xs font-bold rounded uppercase ${statusBadgeClass}`}>
                          Work: {order.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="text-[11px] font-semibold">
                        {order.payment?.status === 'approved' || order.status === 'active' || order.status === 'completed' ? (
                          <span className="text-emerald-700 dark:text-emerald-400">Payment: Paid</span>
                        ) : order.payment?.status === 'rejected' ? (
                          <span className="text-rose-600 dark:text-rose-400">Payment: Rejected</span>
                        ) : paymentSubmitted ? (
                          <span className="text-amber-600 dark:text-amber-400 inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" /> Payment: Verifying
                          </span>
                        ) : (
                          <span className="text-slate-500 dark:text-gray-400">Payment: Unpaid</span>
                        )}
                      </div>
                    </td>

                    <td className="p-4 text-right">
                      {order.status === 'pending_payment' && !paymentSubmitted ? (
                        <button
                          type="button"
                          onClick={() => onPayClick(order)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded shadow-sm"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Pay Now</span>
                        </button>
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
