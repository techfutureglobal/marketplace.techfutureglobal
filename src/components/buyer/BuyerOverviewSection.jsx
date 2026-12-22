// ==============================================================================
// Buyer Component: Overview Summary Section
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// ==============================================================================

import React from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { ShoppingBag, CheckCircle, Clock, DollarSign, PlusCircle } from 'lucide-react';

export const BuyerOverviewSection = ({ orders = [], onNewOrderClick }) => {
  const { user } = useAuth();
  const displayName = user?.username || 'Buyer';
  const totalOrders = orders.length;
  const activeOrders = orders.filter(o => o.status === 'active').length;
  const completedOrders = orders.filter(o => o.status === 'completed').length;
  const totalSpent = orders
    .filter(o => o.status === 'active' || o.status === 'completed')
    .reduce((sum, o) => sum + Number(o.total_amount), 0);

  const cards = [
    {
      title: 'Total Campaigns',
      value: totalOrders,
      icon: ShoppingBag,
      colorClass: 'text-sky-700 dark:text-sky-400 bg-sky-100 dark:bg-sky-950'
    },
    {
      title: 'Active Campaigns',
      value: activeOrders,
      icon: Clock,
      colorClass: 'text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-950'
    },
    {
      title: 'Completed Campaigns',
      value: completedOrders,
      icon: CheckCircle,
      colorClass: 'text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950'
    },
    {
      title: 'Total Spent (BDT)',
      value: `৳${totalSpent.toFixed(2)}`,
      icon: DollarSign,
      colorClass: 'text-teal-700 dark:text-teal-400 bg-teal-100 dark:bg-teal-950'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-block text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 mb-1">
            Welcome back, {displayName}
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            Buyer Dashboard
          </h2>
          <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
            Manage your social promotion campaigns and monitor realtime engagement
          </p>
        </div>
        <button
          type="button"
          onClick={onNewOrderClick}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded transition-colors shadow-sm self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Create New Campaign</span>
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {cards.map((c, i) => {
          const Icon = c.icon;
          return (
            <div
              key={i}
              className="p-5 rounded-lg border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm flex items-start gap-3.5"
            >
              <div className={`p-2.5 rounded ${c.colorClass}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-500 dark:text-gray-400">
                  {c.title}
                </span>
                <div className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
                  {c.value}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
