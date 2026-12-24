// ==============================================================================
// Admin Component: Freelancer Task Proof Audit & Verification (100% English UI)
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { useNotification } from '../../context/NotificationContext.jsx';
import { TableSkeleton } from '../common/Skeleton.jsx';
import { EmptyState } from '../common/EmptyState.jsx';
import { Check, X, ExternalLink, Image, Search, RotateCcw } from 'lucide-react';

export const ProofVerificationSection = () => {
  const { showToast, showConfirmModal } = useNotification();
  const [proofs, setProofs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchProofs = async () => {
    setIsLoading(true);
    try {
      const res = await api.getAllProofs();
      if (res.success) setProofs(res.proofs || []);
    } catch (err) {
      setProofs([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProofs();
  }, []);

  const handleVerify = async (proofId, action, username, reward) => {
    if (action === 'reject') {
      const confirmed = await showConfirmModal({
        title: 'Reject Task Proof',
        message: `Are you sure you want to reject this proof for ${username}? This will mark the task as rejected.`,
        type: 'danger'
      });
      if (!confirmed) return;
    } else if (action === 'undo') {
      const confirmed = await showConfirmModal({
        title: 'Undo / Revert Proof Decision',
        message: `Are you sure you want to revert this proof decision for ${username} back to pending?`,
        type: 'warning'
      });
      if (!confirmed) return;
    }

    try {
      const res = await api.verifyProof(proofId, { action });
      if (res.success) {
        showToast(res.message, 'success');
        fetchProofs();
      }
    } catch (err) {
      showToast(err.message || 'Operation failed.', 'danger');
    }
  };

  const filteredProofs = proofs.filter(p => {
    if (!search.trim()) return true;
    const term = search.trim().toLowerCase();
    return (
      p.order_code?.toLowerCase().includes(term) ||
      p.freelancer_username?.toLowerCase().includes(term) ||
      p.task_title?.toLowerCase().includes(term) ||
      p.status?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg shadow-sm overflow-hidden">
      <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Freelancer Proof Review Queue (Admin Override / Undo / Redo)
          </h3>
          <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
            Inspect proofs, override buyer decisions, or undo/redo approved &amp; rejected submissions
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Order ID (#ORD-...), earner..."
            className="w-full pl-8 pr-3 py-1.5 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-teal-600"
          />
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2 pointer-events-none" />
        </div>
      </div>

      {isLoading ? (
        <div className="p-6">
          <TableSkeleton rows={4} cols={7} />
        </div>
      ) : filteredProofs.length === 0 ? (
        <div className="p-8">
          <EmptyState
            title="No proofs found"
            description="No freelancer submissions match your filter."
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-gray-950 border-b border-slate-200 dark:border-gray-800 text-xs font-bold text-slate-600 dark:text-gray-400 uppercase tracking-wider">
                <th className="p-4">Order ID</th>
                <th className="p-4">Earner</th>
                <th className="p-4">Task Details</th>
                <th className="p-4">Reward</th>
                <th className="p-4">Proof Evidence</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Action / Undo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
              {filteredProofs.map(p => {
                let badge = 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
                if (p.status === 'approved') badge = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';
                if (p.status === 'rejected') badge = 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300';
                if (p.status === 'appealed') badge = 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300';

                return (
                  <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-gray-800/40 transition-colors">
                    <td className="p-4 font-mono text-xs font-bold text-slate-900 dark:text-white">
                      {p.order_code ? `#${p.order_code}` : '—'}
                    </td>

                    <td className="p-4 font-bold text-slate-900 dark:text-white">
                      {p.freelancer_username}
                      <div className="text-[10px] text-slate-400 font-normal">
                        {new Date(p.created_at).toLocaleString()}
                      </div>
                    </td>

                    <td className="p-4 max-w-xs">
                      <div className="font-semibold text-slate-900 dark:text-gray-100 truncate">
                        {p.task_title}
                      </div>
                    </td>

                    <td className="p-4 font-bold text-emerald-700 dark:text-emerald-400">
                      ৳{Number(p.reward_amount).toFixed(2)}
                    </td>

                    <td className="p-4 max-w-sm">
                      {p.proof_text && (
                        <div className="text-xs text-slate-700 dark:text-gray-300 mb-1">
                          <strong className="text-slate-900 dark:text-white">Text:</strong> {p.proof_text}
                        </div>
                      )}
                      {p.proof_screenshot_url && (
                        <a
                          href={p.proof_screenshot_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-sky-600 dark:text-sky-400 hover:underline font-medium"
                        >
                          <Image className="w-3.5 h-3.5" />
                          <span>View Proof Screenshot</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </td>

                    <td className="p-4">
                      <span className={`px-2.5 py-1 text-xs font-bold rounded uppercase ${badge}`}>
                        {p.status}
                      </span>
                    </td>

                    <td className="p-4 text-right">
                      {(p.status === 'pending' || p.status === 'appealed') ? (
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleVerify(p.id, 'approve', p.freelancer_username, p.reward_amount)}
                            className="inline-flex items-center gap-1 px-3 py-1 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded shadow-sm"
                          >
                            <Check className="w-3.5 h-3.5" /> Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleVerify(p.id, 'reject', p.freelancer_username, p.reward_amount)}
                            className="inline-flex items-center gap-1 px-3 py-1 text-xs font-bold text-white bg-rose-700 hover:bg-rose-800 rounded shadow-sm"
                          >
                            <X className="w-3.5 h-3.5" /> Reject
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleVerify(p.id, 'undo', p.freelancer_username, p.reward_amount)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-amber-900 dark:text-amber-200 bg-amber-100 dark:bg-amber-950 hover:bg-amber-200 rounded"
                            title="Undo decision and revert to pending"
                          >
                            <RotateCcw className="w-3.5 h-3.5" /> Undo
                          </button>
                          {p.status === 'rejected' && (
                            <button
                              type="button"
                              onClick={() => handleVerify(p.id, 'approve', p.freelancer_username, p.reward_amount)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded"
                              title="Redo and approve this proof"
                            >
                              <Check className="w-3.5 h-3.5" /> Redo Approve
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
