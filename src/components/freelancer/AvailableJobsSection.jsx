// ==============================================================================
// Freelancer Component: Available Micro Jobs Marketplace
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// Features Concurrency Slot Claiming & Realtime Status.
// ==============================================================================

import React, { useState } from 'react';
import { CardSkeleton } from '../common/Skeleton.jsx';
import { EmptyState } from '../common/EmptyState.jsx';
import { ExternalLink, Check, Clock, AlertCircle } from 'lucide-react';

export const AvailableJobsSection = ({ jobs = [], isLoading = false, onClaimJob, onSubmitProofClick }) => {
  const [platformFilter, setPlatformFilter] = useState('all');

  const visibleJobs = jobs.filter(
    j => !['submitted', 'approved', 'rejected'].includes(j.user_status)
  );

  const filteredJobs = platformFilter === 'all'
    ? visibleJobs
    : visibleJobs.filter(j => j.platform.toLowerCase() === platformFilter.toLowerCase());

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Available Micro Jobs
          </h3>
          <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
            Claim an active slot, perform the action, and submit proof to receive instant rewards
          </p>
        </div>

        {/* Platform Selector Filter */}
        <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
          {['all', 'facebook', 'youtube', 'tiktok', 'whatsapp', 'other'].map(p => (
            <button
              key={p}
              type="button"
              onClick={() => setPlatformFilter(p)}
              className={`px-3 py-1.5 rounded uppercase transition-colors ${
                platformFilter === p
                  ? 'bg-teal-700 text-white'
                  : 'bg-white dark:bg-gray-800 text-slate-700 dark:text-gray-300 border border-slate-200 dark:border-gray-700 hover:bg-slate-50'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : filteredJobs.length === 0 ? (
        <EmptyState
          title="No jobs available in this category"
          description="Check back shortly or select another platform tab to find available micro tasks."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredJobs.map(job => {
            const isClaimed = job.user_status === 'claimed';
            const isSubmitted = job.user_status === 'submitted';
            const isApproved = job.user_status === 'approved';
            const slotsLeft = job.remaining_slots !== undefined ? job.remaining_slots : Math.max(0, job.total_quantity - job.claimed_quantity);

            return (
              <div
                key={job.id}
                className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg p-6 shadow-sm flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                        {job.platform}
                      </span>
                      {job.order_code && (
                        <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 dark:bg-gray-800 dark:text-gray-300">
                          #{job.order_code}
                        </span>
                      )}
                    </div>
                    <span className="text-base font-black text-emerald-700 dark:text-emerald-400">
                      ৳{Number(job.reward_per_task).toFixed(2)}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white line-clamp-1">
                      {job.title}
                    </h4>
                    <p className="mt-1 text-xs text-slate-600 dark:text-gray-400 line-clamp-3 leading-relaxed">
                      {job.proof_instructions}
                    </p>
                  </div>

                  {job.image_url && (
                    <div className="rounded overflow-hidden border border-slate-200 dark:border-gray-800 bg-slate-50 dark:bg-gray-950">
                      <img
                        src={job.image_url}
                        alt={job.title}
                        className="w-full h-32 object-cover"
                      />
                    </div>
                  )}

                  <div className="pt-2">
                    <a
                      href={job.target_link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-sky-600 dark:text-sky-400 font-medium hover:underline max-w-full truncate"
                    >
                      <span className="truncate">Open Target Link</span>
                      <ExternalLink className="w-3 h-3 flex-shrink-0" />
                    </a>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-gray-800 flex items-center justify-between">
                  <span className="text-xs text-slate-500 dark:text-gray-400 font-medium">
                    {slotsLeft} slots remaining
                  </span>

                  {isApproved ? (
                    <span className="px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 rounded flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> Approved
                    </span>
                  ) : isSubmitted ? (
                    <span className="px-3 py-1.5 text-xs font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950 rounded flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> In Review
                    </span>
                  ) : isClaimed ? (
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 text-xs font-bold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950 border border-sky-200 dark:border-sky-800 rounded flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> Claimed
                      </span>
                      <button
                        type="button"
                        onClick={() => onSubmitProofClick(job)}
                        className="px-3.5 py-1.5 text-xs font-bold text-white bg-sky-700 hover:bg-sky-800 rounded shadow-sm transition-colors"
                      >
                        Submit Proof
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={slotsLeft <= 0}
                      onClick={() => onClaimJob(job.id)}
                      className="px-4 py-1.5 text-xs font-bold text-white bg-teal-700 hover:bg-teal-800 rounded shadow-sm disabled:opacity-50 transition-colors"
                    >
                      {slotsLeft <= 0 ? 'Slots Full' : 'Claim Job'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
