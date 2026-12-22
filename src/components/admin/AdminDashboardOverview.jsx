// ==============================================================================
// Admin Component: Dashboard Overview Statistics (100% English UI)
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// ==============================================================================

import React from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { Users, ShoppingBag, Clock, CheckCircle, Wallet, ArrowDownRight, ShieldCheck, DollarSign } from 'lucide-react';

export const AdminDashboardOverview = ({ stats = {} }) => {
  const { user } = useAuth();
  const displayName = user?.username || 'Admin';
  const cards = [
    {
      title: 'Total Users Registered',
      value: stats.total_users || 0,
      sub: `${stats.total_buyers || 0} Buyers • ${stats.total_freelancers || 0} Freelancers`,
      icon: Users,
      color: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300'
    },
    {
      title: 'Gross Order Volume',
      value: `৳${stats.total_volume_bdt || '0.00'}`,
      sub: `${stats.total_orders || 0} Total Campaigns Placed`,
      icon: DollarSign,
      color: 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300'
    },
    {
      title: 'Pending Payments',
      value: stats.pending_payments || 0,
      sub: 'Action required for campaign activation',
      icon: Clock,
      color: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
    },
    {
      title: 'Pending Proof Reviews',
      value: stats.pending_proofs || 0,
      sub: 'Freelancer task proofs awaiting audit',
      icon: CheckCircle,
      color: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300'
    },
    {
      title: 'Pending Cashout Requests',
      value: stats.pending_withdrawals || 0,
      sub: 'Withdrawals awaiting mobile payout',
      icon: ArrowDownRight,
      color: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
    },
    {
      title: 'Total Paid Out to Earners',
      value: `৳${stats.total_paid_out_bdt || '0.00'}`,
      sub: 'Successfully sent via bKash / Nagad',
      icon: Wallet,
      color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
    },
    {
      title: '10% Promotion Contributions',
      value: `৳${stats.total_contributions_retained_bdt || '0.00'}`,
      sub: 'Retained liquidity for task boosting',
      icon: ShieldCheck,
      color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-block text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 mb-1">
          Welcome back, {displayName}
        </span>
        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
          System Administration Hub
        </h2>
        <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
          Realtime financial surveillance, verification queues, and platform rates control
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {cards.map((c, i) => {
          const Icon = c.icon;
          return (
            <div
              key={i}
              className="p-5 rounded-lg border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm flex items-start gap-4"
            >
              <div className={`p-2.5 rounded ${c.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <span className="text-xs font-semibold text-slate-500 dark:text-gray-400">
                  {c.title}
                </span>
                <div className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                  {c.value}
                </div>
                <div className="text-[11px] text-slate-400 dark:text-gray-500 mt-1">
                  {c.sub}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
