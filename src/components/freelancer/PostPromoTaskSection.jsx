// ==============================================================================
// Freelancer Component: Post Promotion Task (Using Promotion Balance)
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// Enables freelancers to spend non-withdrawable Promotion Balance on campaigns.
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { useNotification } from '../../context/NotificationContext.jsx';
import { Gift, PlusCircle, ArrowRight, Sparkles } from 'lucide-react';

export const PostPromoTaskSection = ({ promotionBalance = 0, onTaskPosted }) => {
  const { showToast, showAlertModal } = useNotification();
  const [rates, setRates] = useState([]);
  const [platform, setPlatform] = useState('facebook');
  const [taskType, setTaskType] = useState('');
  const [title, setTitle] = useState('');
  const [targetLink, setTargetLink] = useState('');
  const [quantity, setQuantity] = useState(25);
  const [instructions, setInstructions] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    api.getRates().then(res => {
      if (res.success && res.rates) {
        setRates(res.rates);
        const first = res.rates[0];
        if (first) {
          setPlatform(first.platform);
          setTaskType(first.task_type);
        }
      }
    });
  }, []);

  const handlePlatformChange = (p) => {
    setPlatform(p);
    const available = rates.filter(r => r.platform.toLowerCase() === p.toLowerCase());
    if (available.length > 0) {
      setTaskType(available[0].task_type);
    }
  };

  const availableTasks = rates.filter(r => r.platform.toLowerCase() === platform.toLowerCase());
  const activeRate = availableTasks.find(r => r.task_type === taskType) || availableTasks[0];
  const unitPrice = activeRate ? Number(activeRate.buyer_unit_price) : 1.50;
  const totalCost = Number((quantity * unitPrice).toFixed(2));

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title || !targetLink || !instructions) {
      showToast('Please fill out all campaign fields.', 'warning');
      return;
    }

    if (totalCost > Number(promotionBalance)) {
      showAlertModal({
        title: 'Insufficient Promotion Balance',
        message: `This campaign requires ৳${totalCost.toFixed(2)}, but your Promotion Balance is ৳${Number(promotionBalance).toFixed(2)}. Please reduce quantity or earn more bonuses.`,
        type: 'warning'
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.postPromotionTask({
        platform,
        task_type: taskType,
        title: title.trim(),
        target_link: targetLink.trim(),
        quantity: parseInt(quantity, 10),
        proof_instructions: instructions.trim()
      });

      if (res.success) {
        showAlertModal({
          title: 'Promotion Task Submitted!',
          message: `Your campaign "${title}" has been placed using ৳${totalCost.toFixed(2)} from your Promotion Balance. It will be live on the marketplace once approved by Admin.`,
          type: 'success'
        }).then(() => {
          onTaskPosted(res.new_promotion_balance);
          setTitle('');
          setTargetLink('');
          setInstructions('');
        });
      }
    } catch (err) {
      showAlertModal({
        title: 'Campaign Error',
        message: err.message || 'Unable to post promotion task.',
        type: 'danger'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-gray-800 gap-2">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Gift className="w-5 h-5 text-teal-700 dark:text-teal-400" />
            Post Promotion Task (Using Promotion Balance)
          </h3>
          <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
            Boost your own social media channels using your complimentary ৳100 signup credit
          </p>
        </div>
        <div className="px-3 py-1.5 rounded bg-teal-100 text-teal-900 dark:bg-teal-950 dark:text-teal-300 border border-teal-300 dark:border-teal-800 text-xs font-bold self-start sm:self-auto">
          Available Promo Balance: ৳{Number(promotionBalance).toFixed(2)}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-2">
            Target Platform *
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {['facebook', 'youtube', 'tiktok', 'whatsapp', 'other'].map(p => (
              <button
                key={p}
                type="button"
                onClick={() => handlePlatformChange(p)}
                className={`py-2 px-3 text-xs font-bold rounded uppercase border transition-colors ${
                  platform === p
                    ? 'bg-teal-700 text-white border-teal-700'
                    : 'bg-slate-50 dark:bg-gray-800 text-slate-700 dark:text-gray-300 border-slate-200 dark:border-gray-700 hover:border-teal-600'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
              Task Type *
            </label>
            <select
              value={taskType}
              onChange={(e) => setTaskType(e.target.value)}
              className="w-full px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-600"
            >
              {availableTasks.map(t => (
                <option key={t.id} value={t.task_type}>
                  {t.task_type} (৳{Number(t.buyer_unit_price).toFixed(2)} / unit)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
              Campaign Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Follow My Facebook Page"
              className="w-full px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-600"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
            Target Public Link *
          </label>
          <input
            type="url"
            required
            value={targetLink}
            onChange={(e) => setTargetLink(e.target.value)}
            placeholder="https://facebook.com/yourpage"
            className="w-full px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-600"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
              Task Quantity *
            </label>
            <input
              type="number"
              min={10}
              max={1000}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value || '1', 10)))}
              className="w-full px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-600"
            />
          </div>

          <div className="p-3 rounded bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-900 flex justify-between items-center">
            <span className="text-xs text-teal-800 dark:text-teal-300 font-semibold">Cost from Promo Balance:</span>
            <span className="text-lg font-black text-teal-900 dark:text-teal-200">৳{totalCost.toFixed(2)}</span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
            Proof Instructions for Freelancers *
          </label>
          <textarea
            rows={2}
            required
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="e.g. Follow the page and upload a screenshot showing the Following button."
            className="w-full px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-600"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting || totalCost > Number(promotionBalance)}
          className="w-full py-3 rounded text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{isSubmitting ? 'Submitting...' : `Spend ৳${totalCost.toFixed(2)} Promo Credit & Publish`}</span>
        </button>
      </form>
    </div>
  );
};
