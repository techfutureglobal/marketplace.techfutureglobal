// ==============================================================================
// Admin Component: Platform Rates Configuration Matrix (100% English UI)
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { useNotification } from '../../context/NotificationContext.jsx';
import { TableSkeleton } from '../common/Skeleton.jsx';
import { Save, Check, Sliders } from 'lucide-react';

export const PlatformRatesSection = () => {
  const { showToast } = useNotification();
  const [rates, setRates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editValues, setEditValues] = useState({});

  const fetchRates = async () => {
    setIsLoading(true);
    try {
      const res = await api.getRates();
      if (res.success) setRates(res.rates || []);
    } catch (err) {
      setRates([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRates();
  }, []);

  const handleStartEdit = (rate) => {
    setEditingId(rate.id);
    setEditValues({
      buyer_unit_price: rate.buyer_unit_price,
      freelancer_reward: rate.freelancer_reward,
      min_quantity: rate.min_quantity,
      max_quantity: rate.max_quantity,
      is_active: rate.is_active
    });
  };

  const handleSave = async (rateId) => {
    try {
      const res = await api.updateRate(rateId, editValues);
      if (res.success) {
        showToast(res.message, 'success');
        setEditingId(null);
        fetchRates();
      }
    } catch (err) {
      showToast(err.message || 'Failed to update rate.', 'danger');
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg shadow-sm overflow-hidden">
      <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-gray-800 flex justify-between items-center">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sliders className="w-5 h-5 text-teal-700 dark:text-teal-400" />
            Platform Task Rates Matrix
          </h3>
          <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
            Configure Buyer Unit Price vs Freelancer Reward per engagement action
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="p-6">
          <TableSkeleton rows={5} cols={6} />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-gray-950 border-b border-slate-200 dark:border-gray-800 text-xs font-bold text-slate-600 dark:text-gray-400 uppercase tracking-wider">
                <th className="p-4">Platform</th>
                <th className="p-4">Task Type</th>
                <th className="p-4">Buyer Price (৳)</th>
                <th className="p-4">Earner Reward (৳)</th>
                <th className="p-4">Min / Max Qty</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
              {rates.map(r => {
                const isEditing = editingId === r.id;

                return (
                  <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-gray-800/40 transition-colors">
                    <td className="p-4 uppercase text-xs font-bold text-teal-700 dark:text-teal-400">
                      {r.platform}
                    </td>

                    <td className="p-4 font-semibold text-slate-900 dark:text-gray-100">
                      {r.task_type}
                    </td>

                    <td className="p-4">
                      {isEditing ? (
                        <input
                          type="number"
                          step="0.10"
                          value={editValues.buyer_unit_price}
                          onChange={(e) => setEditValues({ ...editValues, buyer_unit_price: e.target.value })}
                          className="w-20 px-2 py-1 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-xs font-bold"
                        />
                      ) : (
                        <span className="font-bold text-slate-900 dark:text-white">
                          ৳{Number(r.buyer_unit_price).toFixed(2)}
                        </span>
                      )}
                    </td>

                    <td className="p-4">
                      {isEditing ? (
                        <input
                          type="number"
                          step="0.10"
                          value={editValues.freelancer_reward}
                          onChange={(e) => setEditValues({ ...editValues, freelancer_reward: e.target.value })}
                          className="w-20 px-2 py-1 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-xs font-bold"
                        />
                      ) : (
                        <span className="font-bold text-emerald-700 dark:text-emerald-400">
                          ৳{Number(r.freelancer_reward).toFixed(2)}
                        </span>
                      )}
                    </td>

                    <td className="p-4 text-xs font-mono text-slate-500">
                      {isEditing ? (
                        <div className="flex gap-1 items-center">
                          <input
                            type="number"
                            value={editValues.min_quantity}
                            onChange={(e) => setEditValues({ ...editValues, min_quantity: e.target.value })}
                            className="w-16 px-1.5 py-1 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 text-xs"
                          />
                          <span>-</span>
                          <input
                            type="number"
                            value={editValues.max_quantity}
                            onChange={(e) => setEditValues({ ...editValues, max_quantity: e.target.value })}
                            className="w-20 px-1.5 py-1 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 text-xs"
                          />
                        </div>
                      ) : (
                        <span>{r.min_quantity} – {r.max_quantity}</span>
                      )}
                    </td>

                    <td className="p-4">
                      <span className={`px-2 py-0.5 text-xs font-bold rounded uppercase ${
                        r.is_active
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-slate-100 text-slate-600 dark:bg-gray-800'
                      }`}>
                        {r.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    <td className="p-4 text-right">
                      {isEditing ? (
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleSave(r.id)}
                            className="px-3 py-1 text-xs font-bold text-white bg-teal-700 hover:bg-teal-800 rounded flex items-center gap-1 shadow-sm"
                          >
                            <Save className="w-3.5 h-3.5" /> Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="px-2.5 py-1 text-xs text-slate-600 dark:text-gray-300 bg-slate-100 dark:bg-gray-800 rounded"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleStartEdit(r)}
                          className="px-3 py-1 text-xs font-semibold text-slate-700 dark:text-gray-300 bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 rounded"
                        >
                          Edit
                        </button>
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
