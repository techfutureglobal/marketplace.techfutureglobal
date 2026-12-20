// ==============================================================================
// Admin Component: Order & Task Monitoring + Task Approval / Moderation
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// 100% English UI. Solid colors, zero gradients, vector icons only.
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { useNotification } from '../../context/NotificationContext.jsx';
import { TableSkeleton } from '../common/Skeleton.jsx';
import { EmptyState } from '../common/EmptyState.jsx';
import { Activity, Check, Pause, Play, XCircle, ExternalLink, Search } from 'lucide-react';

export const OrderTaskMonitoringSection = () => {
  const { showToast } = useNotification();
  const [view, setView] = useState('tasks'); // 'tasks' | 'orders'
  const [tasks, setTasks] = useState([]);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchMonitoring = async () => {
    setIsLoading(true);
    try {
      const res = await api.getAdminMonitoring();
      if (res.success) {
        setTasks(res.tasks || []);
        setOrders(res.orders || []);
      }
    } catch (err) {
      setTasks([]);
      setOrders([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMonitoring();
  }, []);

  const handleModerate = async (taskId, action) => {
    try {
      const res = await api.moderateAdminTask(taskId, { action });
      if (res.success) {
        showToast(res.message, 'success');
        fetchMonitoring();
      }
    } catch (err) {
      showToast(err.message || 'Moderation failed.', 'danger');
    }
  };

  const term = search.trim().toLowerCase();
  const filteredTasks = tasks.filter(t => {
    if (!term) return true;
    return (
      t.order_code?.toLowerCase().includes(term) ||
      t.task_code?.toLowerCase().includes(term) ||
      t.title?.toLowerCase().includes(term) ||
      t.platform?.toLowerCase().includes(term) ||
      t.creator_username?.toLowerCase().includes(term) ||
      t.status?.toLowerCase().includes(term)
    );
  });

  const filteredOrders = orders.filter(o => {
    if (!term) return true;
    return (
      o.order_code?.toLowerCase().includes(term) ||
      o.task_type?.toLowerCase().includes(term) ||
      o.platform?.toLowerCase().includes(term) ||
      o.buyer_username?.toLowerCase().includes(term) ||
      o.status?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg shadow-sm overflow-hidden">
      <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-gray-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Activity className="w-5 h-5 text-teal-700 dark:text-teal-400" />
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Order &amp; Task Monitoring + Moderation
            </h3>
            <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
              Approve pending promotion tasks, pause/cancel active jobs, and monitor buyer orders
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Order ID (#ORD-...), user..."
              className="w-full pl-8 pr-3 py-1.5 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-teal-600"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2 pointer-events-none" />
          </div>

          <div className="flex gap-2 text-xs font-bold">
            <button
              type="button"
              onClick={() => setView('tasks')}
              className={`px-3.5 py-1.5 rounded transition-colors ${
                view === 'tasks'
                  ? 'bg-teal-700 text-white'
                  : 'bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300'
              }`}
            >
              Marketplace Tasks ({filteredTasks.length})
            </button>
            <button
              type="button"
              onClick={() => setView('orders')}
              className={`px-3.5 py-1.5 rounded transition-colors ${
                view === 'orders'
                  ? 'bg-teal-700 text-white'
                  : 'bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300'
              }`}
            >
              Buyer Orders ({filteredOrders.length})
            </button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="p-6">
          <TableSkeleton rows={4} cols={6} />
        </div>
      ) : view === 'tasks' ? (
        filteredTasks.length === 0 ? (
          <div className="p-8">
            <EmptyState title="No tasks found" description="No marketplace tasks match your filter." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-gray-950 border-b border-slate-200 dark:border-gray-800 text-xs font-bold text-slate-600 dark:text-gray-400 uppercase tracking-wider">
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Title &amp; Platform</th>
                  <th className="p-4">Creator</th>
                  <th className="p-4">Progress</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
                {filteredTasks.map(t => (
                  <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-gray-800/40">
                    <td className="p-4 font-mono text-xs font-bold text-slate-900 dark:text-white">
                      #{t.order_code || t.task_code}
                    </td>
                    <td className="p-4">
                      <div className="font-bold text-slate-900 dark:text-white">{t.title}</div>
                      <div className="text-[11px] uppercase font-bold text-teal-700 dark:text-teal-400">
                        {t.platform} • ৳{Number(t.reward_per_task || 0).toFixed(2)}/task
                      </div>
                      <a
                        href={t.target_link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-sky-600 dark:text-sky-400 hover:underline"
                      >
                        <span>Target Link</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                    <td className="p-4 text-xs font-semibold text-slate-700 dark:text-gray-300">
                      {t.creator_username} ({t.creator_type})
                    </td>
                    <td className="p-4 text-xs font-semibold">
                      {t.completed_quantity || 0} / {t.total_quantity} done
                      <div className="text-[10px] text-slate-400">Claimed: {t.claimed_quantity || 0}</div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 text-xs font-bold uppercase rounded ${
                        t.status === 'active'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : t.status === 'pending_approval'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          : t.status === 'paused'
                          ? 'bg-slate-200 text-slate-800 dark:bg-gray-800 dark:text-gray-300'
                          : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                      }`}>
                        {t.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="inline-flex gap-1.5">
                        {t.status === 'pending_approval' && (
                          <button
                            type="button"
                            onClick={() => handleModerate(t.id, 'approve')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded"
                          >
                            <Check className="w-3.5 h-3.5" /> Approve
                          </button>
                        )}
                        {t.status === 'active' && (
                          <button
                            type="button"
                            onClick={() => handleModerate(t.id, 'pause')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-amber-800 bg-amber-100 hover:bg-amber-200 rounded"
                          >
                            <Pause className="w-3.5 h-3.5" /> Pause
                          </button>
                        )}
                        {t.status === 'paused' && (
                          <button
                            type="button"
                            onClick={() => handleModerate(t.id, 'resume')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-white bg-teal-700 hover:bg-teal-800 rounded"
                          >
                            <Play className="w-3.5 h-3.5" /> Resume
                          </button>
                        )}
                        {t.status !== 'cancelled' && t.status !== 'completed' && (
                          <button
                            type="button"
                            onClick={() => handleModerate(t.id, 'cancel')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-white bg-rose-700 hover:bg-rose-800 rounded"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : filteredOrders.length === 0 ? (
        <div className="p-8">
          <EmptyState title="No buyer orders found" description="No buyer orders match your filter." />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-gray-950 border-b border-slate-200 dark:border-gray-800 text-xs font-bold text-slate-600 dark:text-gray-400 uppercase tracking-wider">
                <th className="p-4">Order ID</th>
                <th className="p-4">Buyer</th>
                <th className="p-4">Platform / Task</th>
                <th className="p-4">Progress</th>
                <th className="p-4">Total (BDT)</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
              {filteredOrders.map(o => (
                <tr key={o.id} className="hover:bg-slate-50 dark:hover:bg-gray-800/40">
                  <td className="p-4 font-mono text-xs font-bold text-slate-900 dark:text-white">
                    #{o.order_code}
                  </td>
                  <td className="p-4 text-xs font-bold text-slate-800 dark:text-gray-200">
                    {o.buyer_username}
                  </td>
                  <td className="p-4">
                    <div className="font-semibold text-slate-900 dark:text-white">{o.task_type}</div>
                    <div className="text-[11px] uppercase font-bold text-teal-700 dark:text-teal-400">{o.platform}</div>
                  </td>
                  <td className="p-4 text-xs font-semibold">
                    {o.completed_quantity} / {o.quantity} (Rem: {o.remaining_quantity})
                  </td>
                  <td className="p-4 font-bold text-emerald-700 dark:text-emerald-400">
                    ৳{Number(o.total_amount || 0).toFixed(2)}
                  </td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 text-xs font-bold uppercase rounded bg-slate-100 dark:bg-gray-800 text-slate-800 dark:text-gray-200">
                      {o.status.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
