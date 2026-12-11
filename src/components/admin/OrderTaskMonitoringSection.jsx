// ==============================================================================
// Admin Component: Order & Task Monitoring and Moderation (100% English UI)
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { useNotification } from '../../context/NotificationContext.jsx';
import { TableSkeleton } from '../common/Skeleton.jsx';
import { EmptyState } from '../common/EmptyState.jsx';
import { Eye, Pause, Play, CheckCircle, Trash2, ExternalLink } from 'lucide-react';

export const OrderTaskMonitoringSection = () => {
  const { showToast, showConfirmModal } = useNotification();
  const [orders, setOrders] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState('tasks'); // 'tasks' | 'orders'

  const fetchMonitoring = async () => {
    setIsLoading(true);
    try {
      const res = await api.getOrderAndTaskMonitoring();
      if (res.success) {
        setOrders(res.orders || []);
        setTasks(res.tasks || []);
      }
    } catch (err) {
      setOrders([]);
      setTasks([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMonitoring();
  }, []);

  const handleModerateTask = async (taskId, action, title) => {
    if (action === 'delete') {
      const confirmed = await showConfirmModal({
        title: 'Delete Marketplace Task',
        message: `Are you sure you want to permanently delete "${title}"?`,
        type: 'danger'
      });
      if (!confirmed) return;
    }

    try {
      const res = await api.moderateTask(taskId, action);
      if (res.success) {
        showToast(res.message, 'success');
        fetchMonitoring();
      }
    } catch (err) {
      showToast(err.message || 'Moderation failed.', 'danger');
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg shadow-sm overflow-hidden">
      <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Eye className="w-5 h-5 text-teal-700 dark:text-teal-400" />
            Order &amp; Task Monitoring &amp; Moderation
          </h3>
          <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
            Monitor all buyer campaigns, moderate active marketplace tasks, and track completion progress
          </p>
        </div>

        <div className="flex gap-2 text-xs font-bold">
          <button
            type="button"
            onClick={() => setViewMode('tasks')}
            className={`px-3.5 py-1.5 rounded transition-colors ${
              viewMode === 'tasks'
                ? 'bg-teal-700 text-white'
                : 'bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300'
            }`}
          >
            Marketplace Tasks ({tasks.length})
          </button>
          <button
            type="button"
            onClick={() => setViewMode('orders')}
            className={`px-3.5 py-1.5 rounded transition-colors ${
              viewMode === 'orders'
                ? 'bg-teal-700 text-white'
                : 'bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300'
            }`}
          >
            Buyer Orders ({orders.length})
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="p-6">
          <TableSkeleton rows={4} cols={6} />
        </div>
      ) : viewMode === 'tasks' ? (
        tasks.length === 0 ? (
          <div className="p-8">
            <EmptyState title="No marketplace tasks found" description="Approved buyer orders and promo campaigns appear here." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-gray-950 border-b border-slate-200 dark:border-gray-800 text-xs font-bold text-slate-600 dark:text-gray-400 uppercase tracking-wider">
                  <th className="p-4">Task Code</th>
                  <th className="p-4">Platform &amp; Title</th>
                  <th className="p-4">Reward</th>
                  <th className="p-4">Slots (Done / Total)</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
                {tasks.map(t => (
                  <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-gray-800/40">
                    <td className="p-4 font-mono text-xs font-bold text-slate-900 dark:text-white">
                      {t.task_code}
                    </td>
                    <td className="p-4 max-w-xs">
                      <div className="font-bold text-slate-900 dark:text-white truncate">{t.title}</div>
                      <a
                        href={t.target_link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-sky-600 dark:text-sky-400 hover:underline"
                      >
                        <span className="uppercase font-bold">{t.platform}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                    <td className="p-4 font-bold text-emerald-700 dark:text-emerald-400">
                      ৳{Number(t.reward_per_task || 0).toFixed(2)}
                    </td>
                    <td className="p-4 text-xs font-semibold">
                      {t.completed_quantity || 0} / {t.total_quantity || 0} (Claimed: {t.claimed_quantity || 0})
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 text-xs font-bold uppercase rounded ${
                        t.status === 'active'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : t.status === 'paused'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          : 'bg-slate-100 text-slate-700 dark:bg-gray-800 dark:text-gray-300'
                      }`}>
                        {t.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="inline-flex gap-1.5">
                        {t.status !== 'active' && (
                          <button
                            type="button"
                            onClick={() => handleModerateTask(t.id, 'active', t.title)}
                            className="p-1.5 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300"
                            title="Approve / Activate"
                          >
                            <Play className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {t.status === 'active' && (
                          <button
                            type="button"
                            onClick={() => handleModerateTask(t.id, 'paused', t.title)}
                            className="p-1.5 rounded bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-950 dark:text-amber-300"
                            title="Pause Task"
                          >
                            <Pause className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {t.status !== 'completed' && (
                          <button
                            type="button"
                            onClick={() => handleModerateTask(t.id, 'completed', t.title)}
                            className="p-1.5 rounded bg-teal-50 text-teal-700 hover:bg-teal-100 dark:bg-teal-950 dark:text-teal-300"
                            title="Mark Completed"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleModerateTask(t.id, 'delete', t.title)}
                          className="p-1.5 rounded bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950 dark:text-rose-300"
                          title="Delete Task"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : orders.length === 0 ? (
        <div className="p-8">
          <EmptyState title="No buyer orders found" description="Orders placed by buyers will appear here." />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-gray-950 border-b border-slate-200 dark:border-gray-800 text-xs font-bold text-slate-600 dark:text-gray-400 uppercase tracking-wider">
                <th className="p-4">Order ID</th>
                <th className="p-4">Buyer</th>
                <th className="p-4">Campaign</th>
                <th className="p-4">Progress</th>
                <th className="p-4">Total</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
              {orders.map(o => (
                <tr key={o.id} className="hover:bg-slate-50 dark:hover:bg-gray-800/40">
                  <td className="p-4 font-mono text-xs font-bold text-slate-900 dark:text-white">#{o.order_code}</td>
                  <td className="p-4 font-semibold">{o.buyer_username}</td>
                  <td className="p-4">
                    <div className="font-semibold">{o.task_type}</div>
                    <div className="text-[11px] uppercase font-bold text-teal-700 dark:text-teal-400">{o.platform}</div>
                  </td>
                  <td className="p-4 text-xs font-semibold">
                    {o.completed_quantity} / {o.quantity} (Rem: {o.remaining_quantity})
                  </td>
                  <td className="p-4 font-bold">৳{Number(o.total_amount || 0).toFixed(2)}</td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 text-xs font-bold uppercase rounded bg-slate-100 dark:bg-gray-800">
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
