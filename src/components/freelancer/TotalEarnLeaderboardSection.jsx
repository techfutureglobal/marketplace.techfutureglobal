// ==============================================================================
// Freelancer Component: Total Earn Breakdown & Top 50 Earners Leaderboard
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// Strictly uses live API data with clean UI Skeleton & EmptyState. No mock arrays.
// All comments in 100% professional English.
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { CardSkeleton, TableSkeleton } from '../common/Skeleton.jsx';
import { EmptyState } from '../common/EmptyState.jsx';
import {
  Briefcase,
  CheckSquare,
  UserPlus,
  Users,
  Award,
  Building2,
  Trophy,
  TrendingUp
} from 'lucide-react';

export const TotalEarnLeaderboardSection = () => {
  const [period, setPeriod] = useState('all'); // 'daily' | 'weekly' | 'monthly' | 'all'
  const [breakdown, setBreakdown] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSummary = async (selectedPeriod) => {
    setIsLoading(true);
    try {
      const res = await api.getEarningsSummary(selectedPeriod);
      if (res.success) {
        setBreakdown(res.breakdown || null);
        setLeaderboard(res.leaderboard || []);
      }
    } catch (err) {
      setBreakdown(null);
      setLeaderboard([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary(period);
  }, [period]);

  const earningSources = [
    {
      key: 'micro_jobs',
      label: 'Micro Jobs',
      value: breakdown?.micro_jobs || 0,
      icon: Briefcase,
      colorClass: 'text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 border-teal-200 dark:border-teal-800'
    },
    {
      key: 'daily_tasks',
      label: 'Daily Tasks',
      value: breakdown?.daily_tasks || 0,
      icon: CheckSquare,
      colorClass: 'text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/60 border-sky-200 dark:border-sky-800'
    },
    {
      key: 'sponsor_bonus',
      label: 'Sponsor Bonus',
      value: breakdown?.sponsor_bonus || 0,
      icon: UserPlus,
      colorClass: 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800'
    },
    {
      key: 'team_bonus',
      label: 'Team Bonus',
      value: breakdown?.team_bonus || 0,
      icon: Users,
      colorClass: 'text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800'
    },
    {
      key: 'rank_incentive',
      label: 'Rank Incentive',
      value: breakdown?.rank_incentive || 0,
      icon: Award,
      colorClass: 'text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800'
    },
    {
      key: 'business_club',
      label: 'Business Club',
      value: breakdown?.business_club || 0,
      icon: Building2,
      colorClass: 'text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Total Earnings Overview & 6 Sources */}
      <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg p-6 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-gray-800">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-teal-700 dark:text-teal-400" />
              Total Earn Breakdown
            </h3>
            <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
              Unified view of all your earnings across every income stream
            </p>
          </div>

          <div className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center gap-2 self-start sm:self-center">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Earned:</span>
            <span className="text-lg font-black">
              ৳{Number(breakdown?.total_earn || 0).toFixed(2)}
            </span>
          </div>
        </div>

        {isLoading && !breakdown ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {earningSources.map(src => {
              const IconComp = src.icon;
              return (
                <div
                  key={src.key}
                  className="p-4 rounded-lg border border-slate-200 dark:border-gray-800 bg-slate-50 dark:bg-gray-950 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg border flex items-center justify-center flex-shrink-0 ${src.colorClass}`}>
                      <IconComp className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-600 dark:text-gray-400 uppercase tracking-wider">
                        {src.label}
                      </div>
                      <div className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
                        ৳{Number(src.value || 0).toFixed(2)}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Top 50 Earners Leaderboard */}
      <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg shadow-sm overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              Top 50 Earners Leaderboard
            </h3>
            <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
              Live ranking of top-performing freelancers across Bangladesh
            </p>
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
                className={`px-3.5 py-1.5 rounded transition-colors cursor-pointer ${
                  period === tab.id
                    ? 'bg-teal-700 text-white'
                    : 'bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300 hover:bg-slate-200 dark:hover:bg-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="p-6">
            <TableSkeleton rows={5} cols={5} />
          </div>
        ) : leaderboard.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="No earners recorded for this period yet"
              description="Complete micro jobs and tasks to climb into the Top 50 Earners Leaderboard."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-gray-950 border-b border-slate-200 dark:border-gray-800 text-xs font-bold text-slate-600 dark:text-gray-400 uppercase tracking-wider">
                  <th className="p-4">Position</th>
                  <th className="p-4">Freelancer</th>
                  <th className="p-4">Rank Tier</th>
                  <th className="p-4">Completed Tasks</th>
                  <th className="p-4 text-right">Earned (BDT)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
                {leaderboard.map(row => (
                  <tr
                    key={row.user_id}
                    className={
                      row.is_current_user
                        ? 'bg-teal-50/70 dark:bg-teal-950/30 font-semibold'
                        : 'hover:bg-slate-50 dark:hover:bg-gray-800/40'
                    }
                  >
                    <td className="p-4 font-black text-slate-900 dark:text-white">
                      #{row.position}
                    </td>
                    <td className="p-4">
                      <span className="font-bold text-slate-900 dark:text-white">
                        {row.username}
                      </span>
                      {row.is_current_user && (
                        <span className="ml-2 px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-teal-700 text-white">
                          You
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 text-xs font-bold rounded bg-slate-100 dark:bg-gray-800 text-slate-800 dark:text-gray-200">
                        {row.rank_name}
                      </span>
                    </td>
                    <td className="p-4 text-slate-700 dark:text-gray-300 font-semibold">
                      {row.completed_tasks_count}
                    </td>
                    <td className="p-4 text-right font-black text-emerald-700 dark:text-emerald-400">
                      ৳{Number(row.earned_amount).toFixed(2)}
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
