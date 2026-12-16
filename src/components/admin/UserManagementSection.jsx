// ==============================================================================
// Admin Component: User Management (100% English UI)
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { useNotification } from '../../context/NotificationContext.jsx';
import { TableSkeleton } from '../common/Skeleton.jsx';
import { EmptyState } from '../common/EmptyState.jsx';
import { Shield, UserX, UserCheck, AlertTriangle, Search, Wallet, X } from 'lucide-react';

export const UserManagementSection = () => {
  const { showToast, showConfirmModal } = useNotification();
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [balanceUser, setBalanceUser] = useState(null);
  const [balanceForm, setBalanceForm] = useState({
    balance_type: 'withdrawable_balance',
    operation: 'credit',
    amount: '',
    reference_type: 'admin_adjustment',
    reason: ''
  });

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const res = await api.getAllUsers(roleFilter, statusFilter);
      if (res.success) setUsers(res.users || []);
    } catch (err) {
      setUsers([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [roleFilter, statusFilter]);

  const handleStatusChange = async (userId, username, newStatus) => {
    const confirmed = await showConfirmModal({
      title: `Confirm Account ${newStatus.toUpperCase()}`,
      message: `Are you sure you want to change user "${username}" status to ${newStatus.toUpperCase()}?`,
      type: newStatus === 'suspended' ? 'danger' : 'warning'
    });

    if (!confirmed) return;

    try {
      const res = await api.updateUserStatus(userId, newStatus);
      if (res.success) {
        showToast(res.message, 'success');
        fetchUsers();
      }
    } catch (err) {
      showToast(err.message || 'Failed to update user status.', 'danger');
    }
  };

  const filtered = users.filter(u => {
    if (!search) return true;
    const term = search.toLowerCase();
    return (
      u.username?.toLowerCase().includes(term) ||
      u.email?.toLowerCase().includes(term) ||
      u.phone?.includes(term)
    );
  });

  return (
    <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg shadow-sm overflow-hidden space-y-4">
      <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-gray-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            User Accounts Directory
          </h3>
          <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
            Audit user roles, multi-balance ledgers, and account status controls
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search user, email..."
              className="pl-8 pr-3 py-1.5 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-teal-600"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-xs font-semibold text-slate-700 dark:text-gray-300 focus:outline-none"
          >
            <option value="all">All Roles</option>
            <option value="buyer">Buyers Only</option>
            <option value="freelancer">Freelancers Only</option>
            <option value="admin">Administrators</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="p-6">
          <TableSkeleton rows={4} cols={5} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-8">
          <EmptyState
            title="No users match filters"
            description="Adjust your search criteria or role filters to view registered users."
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-gray-950 border-b border-slate-200 dark:border-gray-800 text-xs font-bold text-slate-600 dark:text-gray-400 uppercase tracking-wider">
                <th className="p-4">User Details</th>
                <th className="p-4">Role</th>
                <th className="p-4">Status</th>
                <th className="p-4">Balances (BDT)</th>
                <th className="p-4">Payout Account</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
              {filtered.map(u => {
                let statusBadge = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';
                if (u.status === 'suspended') statusBadge = 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300';
                if (u.status === 'flagged') statusBadge = 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';

                return (
                  <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-gray-800/40 transition-colors">
                    <td className="p-4">
                      <div className="font-bold text-slate-900 dark:text-white">
                        {u.username}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-gray-400">
                        {u.email} • {u.phone}
                      </div>
                    </td>

                    <td className="p-4">
                      <span className="px-2.5 py-1 text-xs font-bold uppercase rounded bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                        {u.role}
                      </span>
                    </td>

                    <td className="p-4">
                      <span className={`px-2.5 py-1 text-xs font-bold uppercase rounded ${statusBadge}`}>
                        {u.status}
                      </span>
                    </td>

                    <td className="p-4 text-xs font-mono space-y-0.5">
                      {u.wallet ? (
                        <>
                          <div>Withdrawable: <strong className="text-emerald-700 dark:text-emerald-400">৳{Number(u.wallet.withdrawable_balance || 0).toFixed(2)}</strong></div>
                          <div>Promo Bonus: <strong className="text-teal-700 dark:text-teal-400">৳{Number(u.wallet.promotion_balance || 0).toFixed(2)}</strong></div>
                          <div>Pending: <strong className="text-amber-600 dark:text-amber-400">৳{Number(u.wallet.pending_balance || 0).toFixed(2)}</strong></div>
                        </>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>

                    <td className="p-4 text-xs">
                      {u.payout_account_number ? (
                        <div>
                          <span className="font-bold uppercase text-teal-700 dark:text-teal-400">
                            {u.payout_method}:
                          </span>{' '}
                          <span className="font-mono">{u.payout_account_number}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>

                    <td className="p-4 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setBalanceUser(u);
                            setBalanceForm({
                              balance_type: 'withdrawable_balance',
                              operation: 'credit',
                              amount: '',
                              reference_type: 'admin_adjustment',
                              reason: ''
                            });
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950 rounded hover:bg-teal-100"
                          title="Manage User Wallet Balance"
                        >
                          <Wallet className="w-3 h-3" /> Balance
                        </button>
                        {u.status !== 'active' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(u.id, u.username, 'active')}
                            className="px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 rounded hover:bg-emerald-100"
                            title="Activate account"
                          >
                            Activate
                          </button>
                        )}
                        {u.status !== 'suspended' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(u.id, u.username, 'suspended')}
                            className="px-2.5 py-1 text-xs font-semibold text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950 rounded hover:bg-rose-100"
                            title="Suspend account"
                          >
                            Suspend
                          </button>
                        )}
                        {u.status !== 'flagged' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(u.id, u.username, 'flagged')}
                            className="px-2.5 py-1 text-xs font-semibold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950 rounded hover:bg-amber-100"
                            title="Flag account for review"
                          >
                            Flag
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Balance Management Modal */}
      {balanceUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70" role="dialog" aria-modal="true">
          <div className="bg-white dark:bg-gray-900 border border-slate-300 dark:border-gray-700 rounded-lg max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-200 dark:border-gray-800">
              <div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white">
                  Manage Balance: {balanceUser.username}
                </h4>
                <p className="text-xs text-slate-500 dark:text-gray-400">
                  Credit or debit user wallet with immutable ledger tracking
                </p>
              </div>
              <button type="button" onClick={() => setBalanceUser(null)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const res = await api.adjustUserBalance(balanceUser.id, balanceForm);
                  if (res.success) {
                    showToast(res.message, 'success');
                    setBalanceUser(null);
                    fetchUsers();
                  }
                } catch (err) {
                  showToast(err.message || 'Balance update failed.', 'danger');
                }
              }}
              className="space-y-3"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 dark:text-gray-400 mb-1">Operation</label>
                  <select
                    value={balanceForm.operation}
                    onChange={(e) => setBalanceForm(prev => ({ ...prev, operation: e.target.value }))}
                    className="w-full px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-xs font-semibold"
                  >
                    <option value="credit">Credit (+ Add)</option>
                    <option value="debit">Debit (- Deduct)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 dark:text-gray-400 mb-1">Wallet Bucket</label>
                  <select
                    value={balanceForm.balance_type}
                    onChange={(e) => setBalanceForm(prev => ({ ...prev, balance_type: e.target.value }))}
                    className="w-full px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-xs font-semibold"
                  >
                    <option value="withdrawable_balance">Withdrawable</option>
                    <option value="promotion_balance">Promotion</option>
                    <option value="available_balance">Available</option>
                    <option value="pending_balance">Pending</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 dark:text-gray-400 mb-1">Amount (BDT) *</label>
                  <input
                    type="number"
                    required
                    min="0.01"
                    step="0.01"
                    value={balanceForm.amount}
                    onChange={(e) => setBalanceForm(prev => ({ ...prev, amount: e.target.value }))}
                    placeholder="50.00"
                    className="w-full px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 dark:text-gray-400 mb-1">Source Category</label>
                  <select
                    value={balanceForm.reference_type}
                    onChange={(e) => setBalanceForm(prev => ({ ...prev, reference_type: e.target.value }))}
                    className="w-full px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-xs font-semibold"
                  >
                    <option value="admin_adjustment">Admin Adjustment</option>
                    <option value="rank_incentive">Rank Incentive</option>
                    <option value="business_club">Business Club</option>
                    <option value="sponsor_bonus">Sponsor Bonus</option>
                    <option value="team_bonus">Team Bonus</option>
                    <option value="daily_task_reward">Daily Task Reward</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 dark:text-gray-400 mb-1">Audit Note</label>
                <input
                  type="text"
                  value={balanceForm.reason}
                  onChange={(e) => setBalanceForm(prev => ({ ...prev, reason: e.target.value }))}
                  placeholder="Reason for balance adjustment..."
                  className="w-full px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setBalanceUser(null)} className="px-4 py-2 text-xs font-semibold rounded bg-slate-100 dark:bg-gray-800">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 text-xs font-bold rounded bg-teal-700 hover:bg-teal-800 text-white">
                  Apply Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
