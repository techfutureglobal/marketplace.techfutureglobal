// ==============================================================================
// Admin Component: Freelancer Rank, Daily Earning Cap & Eligibility Control
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// 100% English UI. Solid colors, zero gradients, vector icons only.
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { useNotification } from '../../context/NotificationContext.jsx';
import { Award, Save, Plus, Users } from 'lucide-react';
import { TableSkeleton } from '../common/Skeleton.jsx';

export const RankManagementSection = () => {
  const { showToast } = useNotification();
  const [ranks, setRanks] = useState([]);
  const [freelancers, setFreelancers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [savingLevel, setSavingLevel] = useState(null);

  const [newRank, setNewRank] = useState({
    level: '',
    name: '',
    daily_earning_cap: '300',
    reward_rate_percent: '150',
    min_completed_tasks: '200',
    min_total_earned: '2000',
    min_rating: '4.8'
  });

  const fetchRanks = async () => {
    setIsLoading(true);
    try {
      const res = await api.getRankTiers();
      if (res.success) {
        setRanks(res.ranks || []);
        setFreelancers(res.freelancers || []);
      }
    } catch (err) {
      setRanks([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRanks();
  }, []);

  const handleFieldChange = (level, field, value) => {
    setRanks(prev =>
      prev.map(r => (r.level === level ? { ...r, [field]: value } : r))
    );
  };

  const handleSaveTier = async (tier) => {
    setSavingLevel(tier.level);
    try {
      const res = await api.updateRankTier(tier.level, {
        name: tier.name,
        daily_earning_cap: Number(tier.daily_earning_cap),
        reward_rate_percent: Number(tier.reward_rate_percent),
        min_completed_tasks: Number(tier.min_completed_tasks),
        min_total_earned: Number(tier.min_total_earned),
        min_rating: Number(tier.min_rating)
      });
      if (res.success) {
        showToast(res.message, 'success');
        fetchRanks();
      }
    } catch (err) {
      showToast(err.message || 'Failed to update rank tier.', 'danger');
    } finally {
      setSavingLevel(null);
    }
  };

  const handleCreateTier = async (e) => {
    e.preventDefault();
    try {
      const res = await api.createRankTier(newRank);
      if (res.success) {
        showToast(res.message, 'success');
        setNewRank({
          level: '',
          name: '',
          daily_earning_cap: '300',
          reward_rate_percent: '150',
          min_completed_tasks: '200',
          min_total_earned: '2000',
          min_rating: '4.8'
        });
        fetchRanks();
      }
    } catch (err) {
      showToast(err.message || 'Failed to create rank tier.', 'danger');
    }
  };

  const handleAssignUserRank = async (userId, rankLevel) => {
    try {
      const res = await api.updateUserRank(userId, { rank_level: rankLevel });
      if (res.success) {
        showToast(res.message, 'success');
        fetchRanks();
      }
    } catch (err) {
      showToast(err.message || 'Failed to assign user rank.', 'danger');
    }
  };

  return (
    <div className="space-y-8">
      {/* Rank Tiers & Daily Cap Configuration */}
      <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg shadow-sm overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-gray-800 flex items-center gap-2.5">
          <Award className="w-5 h-5 text-teal-700 dark:text-teal-400" />
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Freelancer Ranks, Daily Earning Caps &amp; Eligibility Criteria
            </h3>
            <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
              Configure daily earning limits, reward rate multipliers, and automatic promotion thresholds
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="p-6">
            <TableSkeleton rows={4} cols={7} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-gray-950 border-b border-slate-200 dark:border-gray-800 text-xs font-bold text-slate-600 dark:text-gray-400 uppercase tracking-wider">
                  <th className="p-4">Level</th>
                  <th className="p-4">Rank Name</th>
                  <th className="p-4">Daily Cap (৳)</th>
                  <th className="p-4">Reward Rate (%)</th>
                  <th className="p-4">Min Tasks</th>
                  <th className="p-4">Min Earned (৳)</th>
                  <th className="p-4">Min Rating</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
                {ranks.map(tier => (
                  <tr key={tier.level} className="hover:bg-slate-50 dark:hover:bg-gray-800/40">
                    <td className="p-4 font-bold text-slate-900 dark:text-white">
                      #{tier.level}
                    </td>
                    <td className="p-4">
                      <input
                        type="text"
                        value={tier.name}
                        onChange={(e) => handleFieldChange(tier.level, 'name', e.target.value)}
                        className="w-40 px-2.5 py-1.5 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-xs font-semibold text-slate-900 dark:text-white"
                      />
                    </td>
                    <td className="p-4">
                      <input
                        type="number"
                        step="1"
                        min="0"
                        value={tier.daily_earning_cap}
                        onChange={(e) => handleFieldChange(tier.level, 'daily_earning_cap', e.target.value)}
                        className="w-24 px-2.5 py-1.5 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-xs font-bold text-emerald-700 dark:text-emerald-400"
                      />
                    </td>
                    <td className="p-4">
                      <input
                        type="number"
                        step="5"
                        min="10"
                        value={tier.reward_rate_percent}
                        onChange={(e) => handleFieldChange(tier.level, 'reward_rate_percent', e.target.value)}
                        className="w-20 px-2.5 py-1.5 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-xs font-bold text-teal-700 dark:text-teal-400"
                      />
                    </td>
                    <td className="p-4">
                      <input
                        type="number"
                        min="0"
                        value={tier.min_completed_tasks}
                        onChange={(e) => handleFieldChange(tier.level, 'min_completed_tasks', e.target.value)}
                        className="w-20 px-2.5 py-1.5 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-xs text-slate-900 dark:text-white"
                      />
                    </td>
                    <td className="p-4">
                      <input
                        type="number"
                        min="0"
                        value={tier.min_total_earned}
                        onChange={(e) => handleFieldChange(tier.level, 'min_total_earned', e.target.value)}
                        className="w-24 px-2.5 py-1.5 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-xs text-slate-900 dark:text-white"
                      />
                    </td>
                    <td className="p-4">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="5"
                        value={tier.min_rating}
                        onChange={(e) => handleFieldChange(tier.level, 'min_rating', e.target.value)}
                        className="w-16 px-2.5 py-1.5 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-xs text-slate-900 dark:text-white"
                      />
                    </td>
                    <td className="p-4 text-right">
                      <button
                        type="button"
                        disabled={savingLevel === tier.level}
                        onClick={() => handleSaveTier(tier)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-white bg-teal-700 hover:bg-teal-800 rounded shadow-sm disabled:opacity-60"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>{savingLevel === tier.level ? 'Saving...' : 'Save'}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Add New Rank Tier Form */}
        <form onSubmit={handleCreateTier} className="p-4 sm:p-6 border-t border-slate-200 dark:border-gray-800 bg-slate-50 dark:bg-gray-950">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-gray-300 mb-3">
            Add New Rank Tier
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 items-end">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Level *</label>
              <input
                type="number"
                required
                min="1"
                value={newRank.level}
                onChange={(e) => setNewRank(prev => ({ ...prev, level: e.target.value }))}
                placeholder="5"
                className="w-full px-2.5 py-1.5 rounded bg-white dark:bg-gray-900 border border-slate-300 dark:border-gray-700 text-xs"
              />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Rank Name *</label>
              <input
                type="text"
                required
                value={newRank.name}
                onChange={(e) => setNewRank(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Level 5 / Pro"
                className="w-full px-2.5 py-1.5 rounded bg-white dark:bg-gray-900 border border-slate-300 dark:border-gray-700 text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Daily Cap (৳)</label>
              <input
                type="number"
                required
                value={newRank.daily_earning_cap}
                onChange={(e) => setNewRank(prev => ({ ...prev, daily_earning_cap: e.target.value }))}
                className="w-full px-2.5 py-1.5 rounded bg-white dark:bg-gray-900 border border-slate-300 dark:border-gray-700 text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Reward %</label>
              <input
                type="number"
                value={newRank.reward_rate_percent}
                onChange={(e) => setNewRank(prev => ({ ...prev, reward_rate_percent: e.target.value }))}
                className="w-full px-2.5 py-1.5 rounded bg-white dark:bg-gray-900 border border-slate-300 dark:border-gray-700 text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Min Tasks</label>
              <input
                type="number"
                value={newRank.min_completed_tasks}
                onChange={(e) => setNewRank(prev => ({ ...prev, min_completed_tasks: e.target.value }))}
                className="w-full px-2.5 py-1.5 rounded bg-white dark:bg-gray-900 border border-slate-300 dark:border-gray-700 text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Min Earned</label>
              <input
                type="number"
                value={newRank.min_total_earned}
                onChange={(e) => setNewRank(prev => ({ ...prev, min_total_earned: e.target.value }))}
                className="w-full px-2.5 py-1.5 rounded bg-white dark:bg-gray-900 border border-slate-300 dark:border-gray-700 text-xs"
              />
            </div>
            <div>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-bold text-white bg-slate-900 hover:bg-black dark:bg-teal-700 dark:hover:bg-teal-800 rounded"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Tier</span>
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Freelancer Manual Rank Override Table */}
      <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg shadow-sm overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-gray-800 flex items-center gap-2.5">
          <Users className="w-5 h-5 text-teal-700 dark:text-teal-400" />
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Freelancer Rank Assignment &amp; Overrides
            </h3>
            <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
              Manually promote/assign a freelancer rank or keep them on automatic eligibility progression
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-gray-950 border-b border-slate-200 dark:border-gray-800 text-xs font-bold text-slate-600 dark:text-gray-400 uppercase tracking-wider">
                <th className="p-4">Freelancer</th>
                <th className="p-4">Completed Tasks</th>
                <th className="p-4">Total Earned</th>
                <th className="p-4">Active Rank</th>
                <th className="p-4 text-right">Override Rank</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
              {freelancers.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-6 text-center text-xs text-slate-500">
                    No active freelancers loaded in session yet.
                  </td>
                </tr>
              ) : (
                freelancers.map(fl => (
                  <tr key={fl.id} className="hover:bg-slate-50 dark:hover:bg-gray-800/40">
                    <td className="p-4">
                      <div className="font-bold text-slate-900 dark:text-white">{fl.username}</div>
                      <div className="text-[11px] text-slate-400">{fl.email}</div>
                    </td>
                    <td className="p-4 font-semibold">{fl.completed_tasks_count}</td>
                    <td className="p-4 font-bold text-emerald-700 dark:text-emerald-400">৳{Number(fl.total_earned || 0).toFixed(2)}</td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 text-xs font-bold rounded bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                        {fl.effective_rank_name}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <select
                        value={fl.assigned_rank_level ?? 'auto'}
                        onChange={(e) => handleAssignUserRank(fl.id, e.target.value)}
                        className="px-2.5 py-1.5 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-xs font-semibold"
                      >
                        <option value="auto">Auto (By Eligibility)</option>
                        {ranks.map(r => (
                          <option key={r.level} value={r.level}>
                            {r.name} (৳{r.daily_earning_cap}/day)
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
