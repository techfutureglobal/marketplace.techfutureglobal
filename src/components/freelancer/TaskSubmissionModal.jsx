// ==============================================================================
// Freelancer Component: Task Proof Submission Modal Dialog
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// ==============================================================================

import React, { useState } from 'react';
import { api } from '../../services/api.js';
import { useNotification } from '../../context/NotificationContext.jsx';
import { X, Send, Image, UploadCloud, CheckCircle2, Loader2 } from 'lucide-react';

export const TaskSubmissionModal = ({ job, onClose, onSuccess }) => {
  const { showToast, showAlertModal } = useNotification();
  const [proofText, setProofText] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadMeta, setUploadMeta] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (PNG, JPG, WebP, etc.).', 'warning');
      return;
    }

    setIsUploading(true);
    try {
      const res = await api.uploadImage(file, 'proofs');
      if (res.success && res.url) {
        setScreenshotUrl(res.url);
        setUploadMeta({
          fileName: res.fileName,
          webpSize: res.webpSize,
          originalSize: res.originalSize
        });
        showToast('Screenshot optimized to .webp and uploaded to B2!', 'success');
      }
    } catch (err) {
      showToast(err.message || 'Image upload failed.', 'danger');
    } finally {
      setIsUploading(false);
    }
  };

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

          <div className="space-y-2.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider">
              Upload Proof Screenshot (Auto-optimized to .webp)
            </label>

            <label className="flex flex-col items-center justify-center w-full p-4 rounded-lg border-2 border-dashed border-slate-300 dark:border-gray-700 bg-slate-50 dark:bg-gray-950 hover:border-teal-600 dark:hover:border-teal-500 transition-colors cursor-pointer">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                disabled={isUploading}
                className="hidden"
              />
              {isUploading ? (
                <div className="flex items-center gap-2 text-xs font-semibold text-teal-700 dark:text-teal-400">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Optimizing to .webp &amp; uploading to B2...</span>
                </div>
              ) : uploadMeta ? (
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    Uploaded as .webp ({Math.max(1, Math.round(uploadMeta.webpSize / 1024))} KB)
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-1 text-center">
                  <UploadCloud className="w-6 h-6 text-teal-700 dark:text-teal-400" />
                  <span className="text-xs font-semibold text-slate-700 dark:text-gray-300">
                    Click to upload screenshot image
                  </span>
                  <span className="text-[11px] text-slate-400">
                    PNG, JPG, JPEG, WebP (Max 10MB, stored as optimized .webp)
                  </span>
                </div>
              )}
            </label>

            {screenshotUrl && (
              <div className="rounded border border-slate-200 dark:border-gray-800 p-2 bg-slate-50 dark:bg-gray-950 flex items-center gap-3">
                <img
                  src={screenshotUrl}
                  alt="Proof preview"
                  className="w-12 h-12 rounded object-cover border border-slate-200 dark:border-gray-700 flex-shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold text-slate-800 dark:text-gray-200 truncate">
                    {uploadMeta ? uploadMeta.fileName : 'Linked Screenshot'}
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-gray-400 truncate">
                    {screenshotUrl}
                  </p>
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-gray-400 uppercase tracking-wider mb-1">
                Or Paste Screenshot URL
              </label>
              <input
                type="url"
                value={screenshotUrl}
                onChange={(e) => {
                  setScreenshotUrl(e.target.value);
                  setUploadMeta(null);
                }}
                placeholder="https://prnt.sc/... or uploaded B2 .webp link"
                className="w-full px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-600"
              />
            </div>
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
