// ==============================================================================
// Admin Component: Financial Reconciliation & Report Export Engine (100% English UI)
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// Verifies Mathematical Ledger Integrity and Provides CSV & Print Reports.
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { useNotification } from '../../context/NotificationContext.jsx';
import { TableSkeleton } from '../common/Skeleton.jsx';
import { FileSpreadsheet, ShieldCheck, Download, AlertTriangle, Printer } from 'lucide-react';

export const ReconciliationReportsSection = () => {
  const { showToast } = useNotification();
  const [reportData, setReportData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchReport = async () => {
    setIsLoading(true);
    try {
      const res = await api.getReconciliationReport();
      if (res.success) setReportData(res.report);
    } catch (err) {
      console.warn('[Reconciliation] Failed to load:', err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const handleExport = (type) => {
    const url = api.getExportUrl(type);
    window.open(url, '_blank');
    showToast(`Exporting ${type} report to CSV...`, 'info');
  };

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="p-6 bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded space-y-4">
        <TableSkeleton rows={4} cols={4} />
      </div>
    );
  }

  const isBalanced = reportData?.ledger_audit?.status === 'balanced';

  return (
    <div className="space-y-6">
      {/* Header & Export Engine */}
      <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-teal-700 dark:text-teal-400" />
            Daily Financial Reconciliation & Integrity Audit
          </h3>
          <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
            Audit Mathematical Ledger Totals (Credits vs Debits) Against Active User Balances
          </p>
        </div>

        {/* 1-Click CSV & Print Export Engine */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleExport('payments')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300 hover:bg-slate-200 border border-slate-300 dark:border-gray-700"
          >
            <Download className="w-3.5 h-3.5" /> Payments CSV
          </button>
          <button
            type="button"
            onClick={() => handleExport('orders')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300 hover:bg-slate-200 border border-slate-300 dark:border-gray-700"
          >
            <Download className="w-3.5 h-3.5" /> Orders CSV
          </button>
          <button
            type="button"
            onClick={() => handleExport('withdrawals')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300 hover:bg-slate-200 border border-slate-300 dark:border-gray-700"
          >
            <Download className="w-3.5 h-3.5" /> Payouts CSV
          </button>
          <button
            type="button"
            onClick={() => handleExport('transactions')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-teal-700 text-white hover:bg-teal-800"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" /> Ledger CSV
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-slate-800 text-white hover:bg-slate-900"
          >
            <Printer className="w-3.5 h-3.5" /> Print Report
          </button>
        </div>
      </div>

      {/* Reconciliation Mathematical Balance Sheet */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-lg border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 space-y-1">
          <span className="text-xs font-semibold text-slate-500 dark:text-gray-400">Total Buyer Deposits</span>
          <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">
            ৳{Number(reportData?.total_buyer_deposits || 0).toFixed(2)}
          </div>
          <span className="text-[10px] text-teal-600 dark:text-teal-400">Verified Mobile Banking</span>
        </div>

        <div className="p-5 rounded-lg border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 space-y-1">
          <span className="text-xs font-semibold text-slate-500 dark:text-gray-400">Total Earner Cashouts</span>
          <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">
            ৳{Number(reportData?.total_freelancer_payouts || 0).toFixed(2)}
          </div>
          <span className="text-[10px] text-emerald-600 dark:text-emerald-400">Net Dispatched to Wallets</span>
        </div>

        <div className="p-5 rounded-lg border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 space-y-1">
          <span className="text-xs font-semibold text-slate-500 dark:text-gray-400">Promotion Contributions (10%)</span>
          <div className="text-2xl font-black text-teal-700 dark:text-teal-400 font-mono">
            ৳{Number(reportData?.total_promotion_contributions_retained || 0).toFixed(2)}
          </div>
          <span className="text-[10px] text-teal-600 dark:text-teal-400">Retained for Task Boosts</span>
        </div>

        <div className="p-5 rounded-lg border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 space-y-1">
          <span className="text-xs font-semibold text-slate-500 dark:text-gray-400">Current Platform Liabilities</span>
          <div className="text-2xl font-black text-amber-700 dark:text-amber-400 font-mono">
            ৳{Number(reportData?.total_withdrawable_liability || 0).toFixed(2)}
          </div>
          <span className="text-[10px] text-amber-600 dark:text-amber-400">Active User Balances</span>
        </div>
      </div>

      {/* Ledger Verification Matrix */}
      <div className={`p-6 rounded-lg border shadow-sm space-y-4 ${
        isBalanced
          ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800'
          : 'bg-rose-50/60 dark:bg-rose-950/20 border-rose-300 dark:border-rose-800'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {isBalanced ? (
              <div className="p-2 rounded bg-emerald-700 text-white">
                <ShieldCheck className="w-6 h-6" />
              </div>
            ) : (
              <div className="p-2 rounded bg-rose-700 text-white">
                <AlertTriangle className="w-6 h-6" />
              </div>
            )}
            <div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                Mathematical Ledger Status: {isBalanced ? 'PERFECTLY BALANCED (100%)' : 'FLAGGED DISCREPANCY'}
              </h4>
              <p className="text-xs text-slate-600 dark:text-gray-300 mt-0.5">
                Audit date: {reportData?.report_date} • Last recomputed: {new Date(reportData?.generated_at).toLocaleTimeString()}
              </p>
            </div>
          </div>

          <div className="px-3.5 py-1.5 rounded text-xs font-bold uppercase tracking-wider text-white bg-slate-900 dark:bg-black self-start sm:self-auto">
            Discrepancy: ৳{reportData?.ledger_audit?.discrepancy_amount?.toFixed(2) || '0.00'}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-200/60 dark:border-gray-800 text-xs">
          <div>
            <span className="text-slate-500 dark:text-gray-400">Total Ledger Credits:</span>
            <div className="font-bold text-sm font-mono text-slate-900 dark:text-white">
              ৳{Number(reportData?.ledger_audit?.total_credits || 0).toFixed(2)}
            </div>
          </div>
          <div>
            <span className="text-slate-500 dark:text-gray-400">Total Ledger Debits:</span>
            <div className="font-bold text-sm font-mono text-slate-900 dark:text-white">
              ৳{Number(reportData?.ledger_audit?.total_debits || 0).toFixed(2)}
            </div>
          </div>
          <div>
            <span className="text-slate-500 dark:text-gray-400">Net Ledger Balance:</span>
            <div className="font-bold text-sm font-mono text-slate-900 dark:text-white">
              ৳{Number(reportData?.ledger_audit?.net_ledger_balance || 0).toFixed(2)}
            </div>
          </div>
          <div>
            <span className="text-slate-500 dark:text-gray-400">Actual Active Wallets Sum:</span>
            <div className="font-bold text-sm font-mono text-slate-900 dark:text-white">
              ৳{Number(reportData?.ledger_audit?.actual_wallets_balance || 0).toFixed(2)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
