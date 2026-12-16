// ==============================================================================
// Admin Component: Security & Action Audit Logs (100% English UI)
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { TableSkeleton } from '../common/Skeleton.jsx';
import { EmptyState } from '../common/EmptyState.jsx';
import { Shield, Clock, Terminal } from 'lucide-react';

export const AuditLogsSection = () => {
  const [view, setView] = useState('system'); // 'system' | 'financial'
  const [logs, setLogs] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [payments, setPayments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getAuditLogs(), api.getFinancialAudit()])
      .then(([sysRes, finRes]) => {
        if (sysRes.success) setLogs(sysRes.logs || []);
        if (finRes.success) {
          setTransactions(finRes.transactions || []);
          setPayments(finRes.payments || []);
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg shadow-sm overflow-hidden">
      <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Terminal className="w-5 h-5 text-teal-700 dark:text-teal-400" />
            Payment, Transaction &amp; Security Audit Log
          </h3>
          <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
            Immutable event log of administrative approvals, payment verifications, and wallet transactions
          </p>
        </div>

        <div className="flex gap-2 text-xs font-bold">
          <button
            type="button"
            onClick={() => setView('system')}
            className={`px-3.5 py-1.5 rounded transition-colors ${
              view === 'system'
                ? 'bg-teal-700 text-white'
                : 'bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300'
            }`}
          >
            System Logs ({logs.length})
          </button>
          <button
            type="button"
            onClick={() => setView('financial')}
            className={`px-3.5 py-1.5 rounded transition-colors ${
              view === 'financial'
                ? 'bg-teal-700 text-white'
                : 'bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300'
            }`}
          >
            Transactions ({transactions.length})
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="p-6">
          <TableSkeleton rows={4} cols={5} />
        </div>
      ) : view === 'financial' ? (
        transactions.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="No financial transactions logged yet"
              description="All wallet credits, debits, and payouts will appear here."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-gray-950 border-b border-slate-200 dark:border-gray-800 text-slate-600 dark:text-gray-400 uppercase tracking-wider font-bold">
                  <th className="p-4">User</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Reference</th>
                  <th className="p-4">Amount (BDT)</th>
                  <th className="p-4">Before / After</th>
                  <th className="p-4">Description</th>
                  <th className="p-4">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
                {transactions.map(tx => (
                  <tr key={tx.id} className="hover:bg-slate-50 dark:hover:bg-gray-800/40">
                    <td className="p-4 font-bold text-slate-900 dark:text-white">{tx.username}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded font-bold uppercase ${
                        tx.transaction_type === 'credit'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                      }`}>
                        {tx.transaction_type}
                      </span>
                    </td>
                    <td className="p-4 font-mono uppercase text-slate-500">{tx.reference_type}</td>
                    <td className="p-4 font-black text-slate-900 dark:text-white">৳{Number(tx.amount || 0).toFixed(2)}</td>
                    <td className="p-4 font-mono text-slate-500">
                      ৳{Number(tx.balance_before || 0).toFixed(2)} → ৳{Number(tx.balance_after || 0).toFixed(2)}
                    </td>
                    <td className="p-4 text-slate-600 dark:text-gray-300 max-w-xs">{tx.description}</td>
                    <td className="p-4 text-slate-400 whitespace-nowrap">{new Date(tx.created_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : logs.length === 0 ? (
        <div className="p-8">
          <EmptyState
            title="No audit entries logged yet"
            description="All platform administrative activities will be recorded here."
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-gray-950 border-b border-slate-200 dark:border-gray-800 text-slate-600 dark:text-gray-400 uppercase tracking-wider font-bold">
                <th className="p-4">Action</th>
                <th className="p-4">Admin / Operator</th>
                <th className="p-4">Target Entity</th>
                <th className="p-4">Details / Parameters</th>
                <th className="p-4">IP Address</th>
                <th className="p-4">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
              {logs.map(log => (
                <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-gray-800/40 transition-colors">
                  <td className="p-4">
                    <span className="px-2 py-0.5 rounded font-mono font-bold uppercase bg-slate-100 text-slate-800 dark:bg-gray-800 dark:text-gray-200">
                      {log.action}
                    </span>
                  </td>
                  <td className="p-4 font-bold text-slate-900 dark:text-white">
                    {log.admin_username}
                  </td>
                  <td className="p-4 font-mono uppercase text-slate-500">
                    {log.table_name} (#{log.record_id})
                  </td>
                  <td className="p-4 text-slate-700 dark:text-gray-300 max-w-sm leading-relaxed">
                    {log.details}
                  </td>
                  <td className="p-4 font-mono text-slate-500">
                    {log.ip_address}
                  </td>
                  <td className="p-4 text-slate-400 whitespace-nowrap">
                    {new Date(log.created_at).toLocaleString()}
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
