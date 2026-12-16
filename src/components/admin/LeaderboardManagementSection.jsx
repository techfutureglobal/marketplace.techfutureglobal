// ==============================================================================
// Admin Component: Top 50 Leaderboard Management
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// 100% English UI. Solid colors, zero gradients, vector icons only.
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { useNotification } from '../../context/NotificationContext.jsx';
import { TableSkeleton } from '../common/Skeleton.jsx';
import { EmptyState } from '../common/EmptyState.jsx';
import { Trophy, EyeOff, Eye } from 'lucide-react';

export const LeaderboardManagementSection = () => {
  const { showToast } = useNotification();
  const [period, setPeriod] = useState('all');
  const [rows, setRows] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchLeaderboard = async (selectedPeriod) => {
    setIsLoading(true);
    try {
      const res = await api.getAdminLeaderboard(selectedPeriod);
      if (res.success) setRows(res.leaderboard || []);
    } catch (err) {
      setRows([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard(period);
  }, [period]);

  const handleToggleExclude = async (userId, currentExcluded) => {
    try {
      const res = await api.toggleLeaderboardExclusion(userId, !currentExcluded);
      if (res.success) {
        showToast(res.message, 'success');
        fetchLeaderboard(period);
      }
    } catch (err) {
      showToast(err.message || 'Operation failed.', 'danger');
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg shadow-sm overflow-hidden">
      <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Trophy className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Top 50 Earners Leaderboard Management
            </h3>
            <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
              Audit Daily, Weekly, Monthly, and All-time top earners and moderate public leaderboard visibility
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs font-bold">
          {[
            { id: 'daily', label: 'Daily' },
            { id: 'weekly', label: 'Weekly' },
            { id: 'monthly', label: 'Monthly' },
            { id: 'all', label: 'All-time' }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setPeriod(tab.id)}
              className={`px-3.5 py-1.5 rounded transition-colors ${
                period === tab.id
                  ? 'bg-teal-700 text-white'
                  : 'bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="p-6">
          <TableSkeleton rows={5} cols={6} />
        </div>
      ) : rows.length === 0 ? (
        <div className="p-8">
          <EmptyState
            title="No leaderboard entries yet"
            description="Freelancer earnings will populate the Top 50 Leaderboard automatically."
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-gray-950 border-b border-slate-200 dark:border-gray-800 text-xs font-bold text-slate-600 dark:text-gray-400 uppercase tracking-wider">
                <th className="p-4">Pos</th>
                <th className="p-4">Freelancer</th>
                <th className="p-4">Rank Tier</th>
                <th className="p-4">Tasks</th>
                <th className="p-4">Earned (BDT)</th>
                <th className="p-4">Visibility</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
              {rows.map(r => (
                <tr key={r.user_id} className="hover:bg-slate-50 dark:hover:bg-gray-800/40">
                  <td className="p-4 font-black text-slate-900 dark:text-white">#{r.position}</td>
                  <td className="p-4">
                    <div className="font-bold text-slate-900 dark:text-white">{r.username}</div>
                    <div className="text-[11px] text-slate-400">{r.email}</div>
                  </td>
                  <td className="p-4 text-xs font-bold">{r.rank_name}</td>
                  <td className="p-4 text-xs font-semibold">{r.completed_tasks_count}</td>
                  <td className="p-4 font-black text-emerald-700 dark:text-emerald-400">
                    ৳{Number(r.earned_amount).toFixed(2)}
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 text-xs font-bold rounded uppercase ${
                      r.leaderboard_excluded
                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    }`}>
                      {r.leaderboard_excluded ? 'Excluded' : 'Visible'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleToggleExclude(r.user_id, r.leaderboard_excluded)}
                      className={`inline-flex items-center gap-1 px-3 py-1 text-xs font-bold rounded ${
                        r.leaderboard_excluded
                          ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                          : 'bg-slate-200 hover:bg-slate-300 dark:bg-gray-800 dark:hover:bg-gray-700 text-slate-800 dark:text-gray-200'
                      }`}
                    >
                      {r.leaderboard_excluded ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{r.leaderboard_excluded ? 'Reinstate' : 'Exclude'}</span>
                    </button>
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
