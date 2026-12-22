// ==============================================================================
// Freelancer Component: Overview Section & 4-Balance Multi-Wallet Display
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// Displays: Promotion, Pending, Available, and Withdrawable Balances.
// ==============================================================================

import React from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { Wallet, Clock, CheckCircle, Gift, Award, TrendingUp, ShieldCheck } from 'lucide-react';
import { PLATFORM_CONFIG } from '../../config/dbConfig.js';

export const FreelancerOverviewSection = ({ wallet = {}, profile = {}, onWithdrawClick, onPostPromoClick }) => {
  const { user } = useAuth();
  const displayName = user?.username || 'Freelancer';
  const promoBal = Number(wallet.promotion_balance || 0).toFixed(2);
  const pendingBal = Number(wallet.pending_balance || 0).toFixed(2);
  const availBal = Number(wallet.available_balance || 0).toFixed(2);
  const withdrawBal = Number(wallet.withdrawable_balance || 0).toFixed(2);

  const compTarget = Number(profile.compulsory_contribution_target || PLATFORM_CONFIG.COMPULSORY_CONTRIBUTION_DEFAULT);
  const compPaid = Number(profile.compulsory_contribution_paid || 0);
  const compProgress = Math.min(100, Math.round((compPaid / compTarget) * 100));

  const rankSummary = profile.rank_summary || {
    rank_level: 1,
    rank_name: 'Level 1 / Rank 1',
    daily_earning_limit: 30,
    earned_today: 0,
    remaining_today: 30,
    todays_progress: 0,
    reward_rate_percent: 100,
    next_rank: null
  };
  const dailyLimit = Number(rankSummary.daily_earning_limit || 30);
  const earnedToday = Number(rankSummary.earned_today || 0);
  const remainingToday = Number(rankSummary.remaining_today ?? Math.max(0, dailyLimit - earnedToday));
  const todaysProgress = Number(rankSummary.todays_progress ?? (dailyLimit > 0 ? Math.min(100, Math.round((earnedToday / dailyLimit) * 100)) : 0));

  return (
    <div className="space-y-6">
      {/* Header with Title and Quick Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-block text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 mb-1">
            Welcome back, {displayName}
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            Freelancer Workspace
          </h2>
          <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
            Complete daily micro tasks, manage multi-wallets, and cash out via mobile banking
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onPostPromoClick}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-teal-800 dark:text-teal-300 bg-teal-100 dark:bg-teal-950 border border-teal-300 dark:border-teal-800 rounded hover:bg-teal-200 transition-colors"
          >
            <Gift className="w-4 h-4" />
            <span>Use Promo Balance (৳{promoBal})</span>
          </button>
          <button
            type="button"
            onClick={onWithdrawClick}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-teal-700 hover:bg-teal-800 rounded transition-colors shadow-sm"
          >
            <Wallet className="w-4 h-4" />
            <span>Withdraw (৳{withdrawBal})</span>
          </button>
        </div>
      </div>

      {/* 4 Separate Wallet Balance Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Wallet 1: Promotion Balance */}
        <div className="p-5 rounded-lg border border-teal-300 dark:border-teal-900 bg-teal-50/50 dark:bg-teal-950/30 space-y-2">
          <div className="flex justify-between items-center text-teal-800 dark:text-teal-400">
            <span className="text-xs font-bold uppercase tracking-wider">Promotion Balance</span>
            <Gift className="w-4 h-4" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-teal-900 dark:text-teal-300">
            ৳{promoBal}
          </div>
          <div className="text-[10px] text-teal-700 dark:text-teal-400 font-medium">
            Non-withdrawable • For Task Boosting
          </div>
        </div>

        {/* Wallet 2: Pending Balance */}
        <div className="p-5 rounded-lg border border-amber-300 dark:border-amber-900 bg-amber-50/50 dark:bg-amber-950/30 space-y-2">
          <div className="flex justify-between items-center text-amber-800 dark:text-amber-400">
            <span className="text-xs font-bold uppercase tracking-wider">Pending Balance</span>
            <Clock className="w-4 h-4" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-amber-900 dark:text-amber-300">
            ৳{pendingBal}
          </div>
          <div className="text-[10px] text-amber-700 dark:text-amber-400 font-medium">
            Under Verification Review
          </div>
        </div>

        {/* Wallet 3: Available Balance */}
        <div className="p-5 rounded-lg border border-sky-300 dark:border-sky-900 bg-sky-50/50 dark:bg-sky-950/30 space-y-2">
          <div className="flex justify-between items-center text-sky-800 dark:text-sky-400">
            <span className="text-xs font-bold uppercase tracking-wider">Available Balance</span>
            <CheckCircle className="w-4 h-4" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-sky-900 dark:text-sky-300">
            ৳{availBal}
          </div>
          <div className="text-[10px] text-sky-700 dark:text-sky-400 font-medium">
            Approved Task Earnings
          </div>
        </div>

        {/* Wallet 4: Withdrawable Balance */}
        <div className="p-5 rounded-lg border border-emerald-400 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/30 space-y-2">
          <div className="flex justify-between items-center text-emerald-800 dark:text-emerald-400">
            <span className="text-xs font-bold uppercase tracking-wider">Withdrawable</span>
            <Wallet className="w-4 h-4" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-emerald-900 dark:text-emerald-300">
            ৳{withdrawBal}
          </div>
          <div className="text-[10px] text-emerald-700 dark:text-emerald-400 font-medium">
            Cashout to bKash / Nagad
          </div>
        </div>
      </div>

      {/* Freelancer Rank & Daily Earning Limit Card */}
      <div className="p-5 rounded-lg border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-teal-700 text-white flex items-center justify-center flex-shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                {rankSummary.rank_name}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-gray-400">
                Daily Earning Limit: <strong className="text-slate-900 dark:text-white">৳{dailyLimit.toFixed(2)}</strong> • Reward Rate: <strong className="text-teal-700 dark:text-teal-400">{rankSummary.reward_rate_percent}%</strong>
              </div>
            </div>
          </div>

          <span className={`px-3 py-1 rounded-full text-xs font-bold self-start sm:self-center ${
            remainingToday <= 0
              ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
              : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
          }`}>
            {remainingToday <= 0 ? 'Daily Limit Reached' : `Remaining Today: ৳${remainingToday.toFixed(2)}`}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center sm:text-left">
          <div className="p-3 rounded bg-slate-50 dark:bg-gray-950 border border-slate-200 dark:border-gray-800">
            <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-gray-400">Daily Limit</div>
            <div className="text-base font-black text-slate-900 dark:text-white mt-0.5">৳{dailyLimit.toFixed(2)}</div>
          </div>
          <div className="p-3 rounded bg-slate-50 dark:bg-gray-950 border border-slate-200 dark:border-gray-800">
            <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-gray-400">Earned Today</div>
            <div className="text-base font-black text-teal-700 dark:text-teal-400 mt-0.5">৳{earnedToday.toFixed(2)}</div>
          </div>
          <div className="p-3 rounded bg-slate-50 dark:bg-gray-950 border border-slate-200 dark:border-gray-800">
            <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-gray-400">Remaining Today</div>
            <div className="text-base font-black text-emerald-700 dark:text-emerald-400 mt-0.5">৳{remainingToday.toFixed(2)}</div>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between items-center text-xs font-semibold">
            <span className="text-slate-700 dark:text-gray-300 flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
              Today&apos;s Progress
            </span>
            <span className="text-teal-700 dark:text-teal-400 font-bold">{todaysProgress}%</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-gray-800 rounded-full h-2.5 overflow-hidden">
            <div
              className={`h-2.5 rounded-full transition-all duration-500 ${
                remainingToday <= 0 ? 'bg-rose-600' : 'bg-teal-700'
              }`}
              style={{ width: `${todaysProgress}%` }}
            />
          </div>
          {rankSummary.next_rank && (
            <p className="text-[11px] text-slate-500 dark:text-gray-400 pt-0.5">
              Next Rank: <strong>{rankSummary.next_rank.name}</strong> (Daily Limit: ৳{Number(rankSummary.next_rank.daily_earning_cap).toFixed(2)}) — Requires {rankSummary.next_rank.min_completed_tasks} completed tasks &amp; ৳{Number(rankSummary.next_rank.min_total_earned).toFixed(0)} earned.
            </p>
          )}
        </div>
      </div>

      {/* Compulsory Promotion Contribution Tracking Bar */}
      <div className="p-4 rounded-lg border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm space-y-2">
        <div className="flex justify-between items-center text-xs">
          <span className="font-bold text-slate-800 dark:text-gray-200 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-teal-700 dark:text-teal-400" />
            Compulsory Promotion Contribution Threshold
          </span>
          <span className="font-semibold text-slate-600 dark:text-gray-400">
            ৳{compPaid.toFixed(2)} / ৳{compTarget.toFixed(2)} ({compProgress}%)
          </span>
        </div>
        <div className="w-full bg-slate-100 dark:bg-gray-800 rounded-full h-2 overflow-hidden">
          <div
            className="bg-teal-700 h-2 rounded-full transition-all duration-500"
            style={{ width: `${compProgress}%` }}
          />
        </div>
        <p className="text-[11px] text-slate-500 dark:text-gray-400 leading-normal">
          10% promotion contribution is automatically accumulated upon every cashout to keep the task boost ecosystem balanced.
        </p>
      </div>
    </div>
  );
};
