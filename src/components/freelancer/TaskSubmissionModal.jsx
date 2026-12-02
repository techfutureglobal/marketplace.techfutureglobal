// ==============================================================================
// Freelancer Component: Task Proof Submission Modal Dialog
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// ==============================================================================

import React, { useState } from 'react';
import { api } from '../../services/api.js';
import { useNotification } from '../../context/NotificationContext.jsx';
import { X, Send, Image, FileText, CheckCircle2 } from 'lucide-react';

export const TaskSubmissionModal = ({ job, onClose, onSuccess }) => {
  const { showToast, showAlertModal } = useNotification();
  const [proofText, setProofText] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!proofText && !screenshotUrl) {
      showToast('Please provide text proof (such as your account username) or a screenshot URL.', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.submitProof({
        assignment_id: job.assignment_id,
        proof_text: proofText.trim(),
        proof_screenshot_url: screenshotUrl.trim()
      });

      if (res.success) {
        showAlertModal({
          title: 'Proof Submitted!',
          message: `Your proof for "${job.title}" has been submitted for verification. Once approved, ৳${Number(job.reward_per_task).toFixed(2)} will be credited to your Available Balance.`,
          type: 'success'
        }).then(() => {
          onSuccess();
          onClose();
        });
      }
    } catch (err) {
      showAlertModal({
        title: 'Submission Error',
        message: err.message || 'Unable to submit task proof.',
        type: 'danger'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="proof-modal-title"
    >
      <div className="bg-white dark:bg-gray-900 border border-slate-300 dark:border-gray-700 rounded-lg max-w-lg w-full p-6 shadow-2xl relative space-y-5">
        <div className="flex justify-between items-start pb-3 border-b border-slate-200 dark:border-gray-800">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
              {job.platform} Task
            </span>
            <h3 id="proof-modal-title" className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
              Submit Proof: {job.title}
            </h3>
            <span className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
              Reward: ৳{Number(job.reward_per_task).toFixed(2)}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-gray-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Proof Instructions Reminder */}
        <div className="p-3.5 rounded bg-slate-50 dark:bg-gray-950 border border-slate-200 dark:border-gray-800 text-xs text-slate-600 dark:text-gray-400 space-y-1">
          <span className="font-bold text-slate-800 dark:text-gray-200">Required Proof:</span>
          <p>{job.proof_instructions}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1">
              Text Proof / Account Username
            </label>
            <textarea
              rows={3}
              value={proofText}
              onChange={(e) => setProofText(e.target.value)}
              placeholder="e.g. My Facebook profile username: /john.doe or channel name"
              className="w-full px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1">
              Screenshot URL / Image Link (Imgur / Drive / Lightshot)
            </label>
            <input
              type="url"
              value={screenshotUrl}
              onChange={(e) => setScreenshotUrl(e.target.value)}
              placeholder="https://prnt.sc/... or https://i.imgur.com/..."
              className="w-full px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-600"
            />
            <p className="mt-1 text-[11px] text-slate-400">
              You can upload your screenshot to prnt.sc, imgur.com or your cloud storage and paste the direct link here.
            </p>
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-gray-300 bg-slate-100 dark:bg-gray-800 rounded hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded flex items-center gap-2 shadow-sm disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? 'Submitting...' : 'Confirm Submission'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
