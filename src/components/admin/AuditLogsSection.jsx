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
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api.getAuditLogs().then(res => {
      if (res.success) setLogs(res.logs || []);
      setIsLoading(false);
    });
  }, []);

  return (
    <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg shadow-sm overflow-hidden">
      <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-gray-800">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Terminal className="w-5 h-5 text-teal-700 dark:text-teal-400" />
          Administrative Action & Security Audit Trail
        </h3>
        <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
          Immutable event log of administrative approvals, setting updates, and system activities
        </p>
      </div>

      {isLoading ? (
        <div className="p-6">
          <TableSkeleton rows={4} cols={5} />
        </div>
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
