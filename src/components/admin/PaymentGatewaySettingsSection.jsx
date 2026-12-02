// ==============================================================================
// Admin Component: Payment Gateway Settings (100% English UI)
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { useNotification } from '../../context/NotificationContext.jsx';
import { TableSkeleton } from '../common/Skeleton.jsx';
import { Smartphone, Save, Check } from 'lucide-react';

export const PaymentGatewaySettingsSection = () => {
  const { showToast } = useNotification();
  const [methods, setMethods] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingCode, setEditingCode] = useState(null);
  const [editValues, setEditValues] = useState({});

  const fetchGateways = async () => {
    setIsLoading(true);
    try {
      const res = await api.getPaymentMethods();
      if (res.success) setMethods(res.payment_methods || []);
    } catch (err) {
      setMethods([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchGateways();
  }, []);

  const handleStartEdit = (m) => {
    setEditingCode(m.code);
    setEditValues({
      account_number: m.account_number,
      account_type: m.account_type,
      instructions: m.instructions,
      is_active: m.is_active
    });
  };

  const handleSave = async (code) => {
    try {
      const res = await api.updatePaymentMethod(code, editValues);
      if (res.success) {
        showToast(res.message, 'success');
        setEditingCode(null);
        fetchGateways();
      }
    } catch (err) {
      showToast(err.message || 'Failed to update gateway.', 'danger');
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg shadow-sm overflow-hidden">
      <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-gray-800">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Smartphone className="w-5 h-5 text-teal-700 dark:text-teal-400" />
          Mobile Banking Gateway Configuration
        </h3>
        <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
          Update recipient mobile wallet numbers for incoming buyer deposits and cashout payouts
        </p>
      </div>

      {isLoading ? (
        <div className="p-6">
          <TableSkeleton rows={4} cols={5} />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-gray-950 border-b border-slate-200 dark:border-gray-800 text-xs font-bold text-slate-600 dark:text-gray-400 uppercase tracking-wider">
                <th className="p-4">Gateway Name</th>
                <th className="p-4">Account Type</th>
                <th className="p-4">Wallet Mobile Number</th>
                <th className="p-4">Instructions</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
              {methods.map(m => {
                const isEditing = editingCode === m.code;

                return (
                  <tr key={m.code} className="hover:bg-slate-50 dark:hover:bg-gray-800/40 transition-colors">
                    <td className="p-4 font-bold text-slate-900 dark:text-white">
                      {m.name}
                    </td>

                    <td className="p-4 uppercase text-xs font-semibold text-slate-600 dark:text-gray-300">
                      {isEditing ? (
                        <select
                          value={editValues.account_type}
                          onChange={(e) => setEditValues({ ...editValues, account_type: e.target.value })}
                          className="px-2 py-1 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 text-xs"
                        >
                          <option value="personal">Personal</option>
                          <option value="merchant">Merchant</option>
                        </select>
                      ) : (
                        m.account_type
                      )}
                    </td>

                    <td className="p-4">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editValues.account_number}
                          onChange={(e) => setEditValues({ ...editValues, account_number: e.target.value })}
                          className="w-40 px-2 py-1 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-xs font-mono font-bold"
                        />
                      ) : (
                        <span className="font-mono font-bold text-slate-900 dark:text-white">
                          {m.account_number}
                        </span>
                      )}
                    </td>

                    <td className="p-4 text-xs text-slate-600 dark:text-gray-400 max-w-xs">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editValues.instructions}
                          onChange={(e) => setEditValues({ ...editValues, instructions: e.target.value })}
                          className="w-full px-2 py-1 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-xs"
                        />
                      ) : (
                        <span className="truncate block">{m.instructions}</span>
                      )}
                    </td>

                    <td className="p-4">
                      <span className={`px-2 py-0.5 text-xs font-bold rounded uppercase ${
                        m.is_active
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {m.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    <td className="p-4 text-right">
                      {isEditing ? (
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleSave(m.code)}
                            className="px-3 py-1 text-xs font-bold text-white bg-teal-700 hover:bg-teal-800 rounded flex items-center gap-1 shadow-sm"
                          >
                            <Save className="w-3.5 h-3.5" /> Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingCode(null)}
                            className="px-2.5 py-1 text-xs text-slate-600 dark:text-gray-300 bg-slate-100 dark:bg-gray-800 rounded"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleStartEdit(m)}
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
