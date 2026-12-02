// ==============================================================================
// Buyer Component: Payment Submission Modal
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// ==============================================================================

import React, { useState } from 'react';
import { api } from '../../services/api.js';
import { useNotification } from '../../context/NotificationContext.jsx';
import { X, Send, Smartphone, AlertCircle, CheckCircle } from 'lucide-react';

export const PaymentSubmitModal = ({ order, paymentMethods = [], onClose, onSuccess }) => {
  const { showToast, showAlertModal } = useNotification();
  const [paymentMethod, setPaymentMethod] = useState(paymentMethods[0]?.code || 'bkash');
  const [senderNumber, setSenderNumber] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedMethod = paymentMethods.find(p => p.code === paymentMethod) || paymentMethods[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!senderNumber || !transactionId) {
      showToast('Please provide your sender number and Transaction ID (TrxID).', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.submitPayment({
        order_id: order.id,
        payment_method: paymentMethod,
        sender_number: senderNumber.trim(),
        transaction_id: transactionId.trim(),
        amount: order.total_amount
      });

      if (res.success) {
        showAlertModal({
          title: 'Payment Submitted',
          message: `Your payment of ৳${order.total_amount} (TrxID: ${transactionId}) for Order #${order.order_code} has been received. Admin will verify and activate your campaign shortly.`,
          type: 'success'
        }).then(() => {
          onSuccess();
          onClose();
        });
      }
    } catch (err) {
      showAlertModal({
        title: 'Payment Submission Error',
        message: err.message || 'Unable to submit payment. Please verify your TrxID.',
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
      aria-labelledby="pay-modal-title"
    >
      <div className="bg-white dark:bg-gray-900 border border-slate-300 dark:border-gray-700 rounded-lg max-w-lg w-full p-6 shadow-2xl relative space-y-5">
        <div className="flex justify-between items-center pb-3 border-b border-slate-200 dark:border-gray-800">
          <div>
            <h3 id="pay-modal-title" className="text-lg font-bold text-slate-900 dark:text-white">
              Complete Payment for Order #{order.order_code}
            </h3>
            <span className="text-xs text-slate-500 dark:text-gray-400">
              Total Amount: ৳{Number(order.total_amount).toFixed(2)}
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

        {/* Payment Instructions Card */}
        <div className="p-4 rounded border border-teal-200 dark:border-teal-900 bg-teal-50 dark:bg-teal-950/40 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-teal-900 dark:text-teal-300">
            <Smartphone className="w-4 h-4" />
            <span>Official Gateway Number</span>
          </div>
          <div className="flex justify-between items-baseline">
            <span className="text-sm font-semibold text-slate-800 dark:text-gray-200">
              {selectedMethod?.name || 'bKash Personal'}:
            </span>
            <span className="text-base font-black text-teal-800 dark:text-teal-400 font-mono">
              {selectedMethod?.account_number || '01844288015'}
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-gray-400 leading-normal">
            {selectedMethod?.instructions || 'Send Money to the number above and enter your Transaction ID (TrxID) below.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1">
              Select Payment Method
            </label>
            <div className="grid grid-cols-4 gap-2">
              {paymentMethods.map(pm => (
                <button
                  key={pm.code}
                  type="button"
                  onClick={() => setPaymentMethod(pm.code)}
                  className={`py-2 px-1 text-xs font-bold rounded uppercase border transition-colors ${
                    paymentMethod === pm.code
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'bg-white dark:bg-gray-800 text-slate-700 dark:text-gray-300 border-slate-300 dark:border-gray-700'
                  }`}
                >
                  {pm.code}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1">
              Sender Mobile Number *
            </label>
            <input
              type="text"
              required
              value={senderNumber}
              onChange={(e) => setSenderNumber(e.target.value)}
              placeholder="01XXXXXXXXX"
              className="w-full px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1">
              Transaction ID (TrxID) *
            </label>
            <input
              type="text"
              required
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
              placeholder="e.g. 9J47AB89 or TrxID"
              className="w-full px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm uppercase tracking-wider font-mono focus:outline-none focus:border-teal-600"
            />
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
              <span>{isSubmitting ? 'Verifying...' : 'Submit Payment'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
