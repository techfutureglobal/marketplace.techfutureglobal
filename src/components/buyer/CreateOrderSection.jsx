// ==============================================================================
// Buyer Component: Create Order Section
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { useNotification } from '../../context/NotificationContext.jsx';
import { PlusCircle, ShieldCheck, ShieldAlert, Loader2, ExternalLink } from 'lucide-react';
import { Skeleton } from '../common/Skeleton.jsx';

export const CreateOrderSection = ({ onOrderCreated }) => {
  const { showToast, showAlertModal } = useNotification();
  const [rates, setRates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [platform, setPlatform] = useState('facebook');
  const [taskType, setTaskType] = useState('');
  const [targetLink, setTargetLink] = useState('');
  const [urlScanState, setUrlScanState] = useState({ status: 'idle', message: '', guiUrl: '' });
  const [quantity, setQuantity] = useState(50);
  const [notes, setNotes] = useState('');
  const [consent, setConsent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let isMounted = true;
    api.getBuyerRates()
      .then(res => {
        if (isMounted && res.success) {
          setRates(res.rates || []);
          const defaultRate = res.rates.find(r => r.platform.toLowerCase() === 'facebook') || res.rates[0];
          if (defaultRate) {
            setPlatform(defaultRate.platform);
            setTaskType(defaultRate.task_type);
            setQuantity(defaultRate.min_quantity || 50);
          }
        }
      })
      .catch(() => {
        if (isMounted) setRates([]);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => { isMounted = false; };
  }, []);

  // Automatically scan pasted/entered targetLink for safety via VirusTotal API v3
  useEffect(() => {
    const trimmed = targetLink.trim();
    if (!trimmed) {
      setUrlScanState({ status: 'idle', message: '', guiUrl: '' });
      return;
    }

    if (!/^https?:\/\/.+\..+/i.test(trimmed)) {
      setUrlScanState({ status: 'unsafe', message: 'Link is Unsafe / Invalid URL format.', guiUrl: '' });
      return;
    }

    setUrlScanState({ status: 'checking', message: 'Checking link safety...', guiUrl: '' });
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await api.scanUrl(trimmed);
        if (cancelled) return;
        if (res.safe) {
          setUrlScanState({
            status: 'safe',
            message: 'Link is Safe',
            guiUrl: res.guiUrl || ''
          });
        } else {
          setUrlScanState({
            status: 'unsafe',
            message: res.message || 'Link is Unsafe / Malicious',
            guiUrl: res.guiUrl || ''
          });
        }
      } catch (err) {
        if (!cancelled) {
          setUrlScanState({ status: 'idle', message: '', guiUrl: '' });
        }
      }
    }, 450);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [targetLink]);

  const handlePlatformChange = (p) => {
    setPlatform(p);
    const available = rates.filter(r => r.platform.toLowerCase() === p.toLowerCase());
    if (available.length > 0) {
      setTaskType(available[0].task_type);
      setQuantity(available[0].min_quantity || 50);
    }
  };

  const availableTasks = rates.filter(r => r.platform.toLowerCase() === platform.toLowerCase());
  const activeRate = availableTasks.find(r => r.task_type === taskType) || availableTasks[0];
  const unitPrice = activeRate ? Number(activeRate.buyer_unit_price) : 1.50;
  const totalAmount = Number((quantity * unitPrice).toFixed(2));

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!targetLink) {
      showToast('Please enter your target public link / URL.', 'warning');
      return;
    }

    if (!consent) {
      showToast('You must acknowledge and agree to the non-refundable digital service policy.', 'warning');
      return;
    }

    if (quantity < (activeRate?.min_quantity || 10) || quantity > (activeRate?.max_quantity || 50000)) {
      showToast(`Quantity must be between ${activeRate?.min_quantity || 10} and ${activeRate?.max_quantity || 50000}.`, 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.createOrder({
        platform,
        task_type: taskType,
        target_link: targetLink.trim(),
        quantity: parseInt(quantity, 10),
        non_refundable_consent: consent,
        notes: notes.trim()
      });

      if (res.success) {
        showToast(`Order #${res.order.order_code} created successfully!`, 'success');
        onOrderCreated(res.order);
        setTargetLink('');
        setNotes('');
        setConsent(false);
      }
    } catch (err) {
      showAlertModal({
        title: 'Order Creation Error',
        message: err.message || 'Unable to place order. Please check your parameters.',
        type: 'danger'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded p-6 space-y-4">
        <Skeleton className="h-6 w-1/3" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg p-6 shadow-sm space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-gray-800">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Create New Promotion Campaign
          </h3>
          <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
            Real Bangladeshi freelancers will complete your targeted actions
          </p>
        </div>
        <div className="px-3 py-1 rounded bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300 text-xs font-bold uppercase">
          Dynamic Rates
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Platform Selection */}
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
                className={`py-2 px-3 text-xs font-bold rounded uppercase border transition-colors ${platform === p
                  ? 'bg-teal-700 text-white border-teal-700'
                  : 'bg-slate-50 dark:bg-gray-800 text-slate-700 dark:text-gray-300 border-slate-200 dark:border-gray-700 hover:border-teal-600'
                  }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Task Type */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
            Task Type *
          </label>
          <select
            value={taskType}
            onChange={(e) => setTaskType(e.target.value)}
            className="w-full px-3 py-2.5 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-600"
          >
            {availableTasks.map(t => (
              <option key={t.id} value={t.task_type}>
                {t.task_type} (৳{Number(t.buyer_unit_price).toFixed(2)} / unit)
              </option>
            ))}
          </select>
        </div>

        {/* Target URL */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
            Target Public Link / URL *
          </label>
          <input
            type="url"
            required
            value={targetLink}
            onChange={(e) => setTargetLink(e.target.value)}
            placeholder="https://facebook.com/yourpage or https://youtube.com/watch?v=..."
            className="w-full px-3 py-2.5 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-600"
          />
          <p className="mt-1 text-[11px] text-slate-500 dark:text-gray-400">
            Ensure your post, video, or profile is set to public so freelancers can complete and submit proof.
          </p>

          {urlScanState.status === 'checking' && (
            <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-gray-300">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-teal-700 dark:text-teal-400" />
              <span>{urlScanState.message}</span>
            </div>
          )}
          {urlScanState.status === 'safe' && (
            <div className="mt-2 flex items-center justify-between gap-2 px-3 py-1.5 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 flex-shrink-0" />
                <span>{urlScanState.message}</span>
              </span>
            </div>
          )}
          {urlScanState.status === 'unsafe' && (
            <div className="mt-2 flex items-center justify-between gap-2 px-3 py-1.5 rounded bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-bold text-rose-700 dark:text-rose-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                <span>{urlScanState.message}</span>
              </span>
            </div>
          )}
        </div>

        {/* Quantity */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider">
                Quantity *
              </label>
              <span className="text-[11px] text-slate-500 dark:text-gray-400">
                Min: {activeRate?.min_quantity || 10} • Max: {activeRate?.max_quantity || 10000}
              </span>
            </div>
            <input
              type="number"
              min={activeRate?.min_quantity || 10}
              max={activeRate?.max_quantity || 50000}
              step={10}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value || '1', 10)))}
              className="w-full px-3 py-2.5 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-600"
            />
          </div>

          <div className="p-3 rounded bg-slate-100 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 flex justify-between items-center">
            <span className="text-xs text-slate-600 dark:text-gray-400">Total Price:</span>
            <span className="text-xl font-black text-teal-700 dark:text-teal-400">
              ৳{totalAmount.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Campaign Notes */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
            Additional Instructions / Notes (Optional)
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Leave positive comments regarding customer service."
            className="w-full px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-600"
          />
        </div>

        {/* Non-Refundable Consent Checkbox */}
        <div className="p-3.5 rounded bg-amber-50border border-amber-300">
          <label className="flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200 cursor-pointer">
            <input
              type="checkbox"
              required
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 rounded border-amber-400 text-teal-700 focus:ring-teal-600"
            />
            <span>
              <strong className="font-semibold">Non-Refundable Policy Agreement:</strong> I understand that once payment is verified and tasks are assigned to freelancers on the marketplace, completed digital engagement actions cannot be reversed or refunded.
            </span>
          </label>
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !consent || urlScanState.status === 'unsafe' || urlScanState.status === 'checking'}
          className="w-full py-3.5 rounded text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{isSubmitting ? 'Placing Order...' : `Confirm Order for ৳${totalAmount.toFixed(2)}`
          }</span>
        </button>
      </form>
    </div>
  );
};
