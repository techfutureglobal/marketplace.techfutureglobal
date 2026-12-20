// ==============================================================================
// Freelancer Component: My Tasks & Proof History Section
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { TableSkeleton } from '../common/Skeleton.jsx';
import { EmptyState } from '../common/EmptyState.jsx';
import { ExternalLink, Clock, CheckCircle, XCircle } from 'lucide-react';

export const MyTasksSection = ({ onSubmitProofClick }) => {
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchMyTasks = async () => {
    try {
      const res = await api.getMyTasks();
      if (res.success) setTasks(res.tasks || []);
    } catch (err) {
      setTasks([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMyTasks();
  }, []);

  return (
    <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg shadow-sm overflow-hidden">
      <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-gray-800 flex justify-between items-center">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            My Claimed & Submitted Tasks
          </h3>
          <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
            Monitor verification status and reward releases
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="p-6">
          <TableSkeleton rows={3} cols={5} />
        </div>
      ) : tasks.length === 0 ? (
        <div className="p-8">
          <EmptyState
            title="No claimed tasks yet"
            description="Browse the Available Micro Jobs tab to claim tasks and start earning."
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-gray-950 border-b border-slate-200 dark:border-gray-800 text-xs font-bold text-slate-600 dark:text-gray-400 uppercase tracking-wider">
                <th className="p-4">Order ID</th>
                <th className="p-4">Platform</th>
                <th className="p-4">Task Title</th>
                <th className="p-4">Reward (BDT)</th>
                <th className="p-4">Claimed At</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
              {tasks.map(assignment => {
                let badge = 'bg-slate-100 text-slate-800 dark:bg-gray-800 dark:text-gray-300';
                if (assignment.status === 'claimed') badge = 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300';
                if (assignment.status === 'submitted') badge = 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
                if (assignment.status === 'approved') badge = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';
                if (assignment.status === 'rejected') badge = 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300';

                return (
                  <tr key={assignment.id} className="hover:bg-slate-50 dark:hover:bg-gray-800/40 transition-colors">
                    <td className="p-4 font-mono text-xs font-bold text-slate-900 dark:text-white">
                      {assignment.order_code ? `#${assignment.order_code}` : '—'}
                    </td>

                    <td className="p-4 uppercase text-xs font-bold text-teal-700 dark:text-teal-400">
                      {assignment.platform}
                    </td>

                    <td className="p-4">
                      <div className="font-semibold text-slate-900 dark:text-gray-100">
                        {assignment.task_title}
                      </div>
                      {assignment.proof?.admin_feedback && (
                        <div className="text-xs text-rose-600 dark:text-rose-400 mt-0.5">
                          Admin feedback: {assignment.proof.admin_feedback}
                        </div>
                      )}
                    </td>

                    <td className="p-4 font-bold text-emerald-700 dark:text-emerald-400">
                      ৳{Number(assignment.reward_per_task).toFixed(2)}
                    </td>

                    <td className="p-4 text-xs text-slate-500 dark:text-gray-400">
                      {new Date(assignment.claimed_at).toLocaleDateString()}
                    </td>

                    <td className="p-4">
                      <span className={`px-2.5 py-1 text-xs font-bold rounded uppercase ${badge}`}>
                        {assignment.status}
                      </span>
                    </td>

                    <td className="p-4 text-right">
                      {assignment.status === 'claimed' && (
                        <button
                          type="button"
                          onClick={() => onSubmitProofClick({
                            ...assignment,
                            assignment_id: assignment.id,
                            reward_per_task: assignment.reward_per_task,
                            title: assignment.task_title
                          })}
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded shadow-sm"
                        >
                          Submit Proof
                        </button>
                      )}
                      {assignment.status === 'submitted' && (
                        <span className="text-xs text-amber-600 dark:text-amber-400 font-medium">In Review</span>
                      )}
                      {assignment.status === 'approved' && (
                        <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium flex items-center justify-end gap-1">
                          <CheckCircle className="w-3.5 h-3.5" /> Credited
                        </span>
                      )}
                      {assignment.status === 'rejected' && (
                        <span className="text-xs text-rose-500 font-medium">Rejected</span>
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
