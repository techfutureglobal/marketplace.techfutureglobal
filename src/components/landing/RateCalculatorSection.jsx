// ==============================================================================
// Modular Landing Page Component: Instant Rate Calculator
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// Dynamically fetches rates from the server and calculates BDT costs.
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { api } from '../../services/api.js';
import { Calculator, ArrowRight, Check } from 'lucide-react';
import { Skeleton } from '../common/Skeleton.jsx';

export const RateCalculatorSection = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [rates, setRates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [selectedPlatform, setSelectedPlatform] = useState('facebook');
  const [selectedTaskType, setSelectedTaskType] = useState('');
  const [quantity, setQuantity] = useState(100);

  useEffect(() => {
    let isMounted = true;
    api.getRates()
      .then(res => {
        if (isMounted && res.success) {
          setRates(res.rates || []);
          const defaultRate = res.rates.find(r => r.platform.toLowerCase() === 'facebook') || res.rates[0];
          if (defaultRate) {
            setSelectedPlatform(defaultRate.platform);
            setSelectedTaskType(defaultRate.task_type);
            setQuantity(defaultRate.min_quantity || 100);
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

  // Filter tasks for selected platform
  const availableTasks = rates.filter(r => r.platform.toLowerCase() === selectedPlatform.toLowerCase());

  // Handle platform switch
  const handlePlatformChange = (p) => {
    setSelectedPlatform(p);
    const tasks = rates.filter(r => r.platform.toLowerCase() === p.toLowerCase());
    if (tasks.length > 0) {
      setSelectedTaskType(tasks[0].task_type);
      setQuantity(tasks[0].min_quantity || 100);
    }
  };

  const activeRate = availableTasks.find(r => r.task_type === selectedTaskType) || availableTasks[0];
  const unitPrice = activeRate ? Number(activeRate.buyer_unit_price) : 1.50;
  const freelancerReward = activeRate ? Number(activeRate.freelancer_reward) : 0.90;
  const totalCost = Number((quantity * unitPrice).toFixed(2));

  return (
    <section id="pricing-rates" className="w-full bg-white dark:bg-gray-900 py-16 md:py-24 border-b border-slate-200 dark:border-gray-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300 text-xs font-semibold">
            <Calculator className="w-4 h-4" />
            <span>Transparent Pricing Matrix</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {t('calc_title')}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-gray-300 leading-relaxed">
            {t('calc_subtitle')}
          </p>
        </div>

        {isLoading ? (
          <div className="mt-12 max-w-4xl mx-auto p-8 bg-slate-50 dark:bg-gray-950 rounded border border-slate-200 dark:border-gray-800 space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : (
          <div className="mt-12 max-w-4xl mx-auto bg-slate-50 dark:bg-gray-950 border border-slate-200 dark:border-gray-800 rounded-lg p-6 sm:p-8 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              {/* Controls */}
              <div className="space-y-5">
                {/* Platform Selector */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                    {t('calc_select_platform')}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {['facebook', 'youtube', 'tiktok', 'whatsapp', 'other'].map(plat => (
                      <button
                        key={plat}
                        type="button"
                        onClick={() => handlePlatformChange(plat)}
                        className={`px-3 py-2 rounded text-xs font-bold uppercase transition-colors border ${
                          selectedPlatform === plat
                            ? 'bg-teal-700 text-white border-teal-700'
                            : 'bg-white dark:bg-gray-900 text-slate-700 dark:text-gray-300 border-slate-300 dark:border-gray-700 hover:border-teal-600'
                        }`}
                      >
                        {plat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Task Type */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                    {t('calc_select_task')}
                  </label>
                  <select
                    value={selectedTaskType}
                    onChange={(e) => setSelectedTaskType(e.target.value)}
                    className="w-full px-3 py-2.5 rounded bg-white dark:bg-gray-900 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-gray-100 text-sm focus:outline-none focus:border-teal-600"
                  >
                    {availableTasks.map(task => (
                      <option key={task.id} value={task.task_type}>
                        {task.task_type} (৳{task.buyer_unit_price}/unit)
                      </option>
                    ))}
                  </select>
                </div>

                {/* Quantity */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider">
                      {t('calc_enter_quantity')}
                    </label>
                    <span className="text-xs text-slate-500 dark:text-gray-400">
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
                    className="w-full px-3 py-2.5 rounded bg-white dark:bg-gray-900 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-gray-100 text-sm focus:outline-none focus:border-teal-600"
                  />
                </div>
              </div>

              {/* Realtime Summary Card */}
              <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded p-6 space-y-4">
                <span className="text-xs font-bold text-slate-500 dark:text-gray-400 uppercase tracking-wider">
                  Order Summary
                </span>

                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-gray-800 text-sm">
                  <div className="flex justify-between text-slate-600 dark:text-gray-400">
                    <span>Unit Price:</span>
                    <span className="font-semibold text-slate-800 dark:text-gray-200">৳{unitPrice.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600 dark:text-gray-400">
                    <span>Quantity:</span>
                    <span className="font-semibold text-slate-800 dark:text-gray-200">{quantity}</span>
                  </div>
                  <div className="flex justify-between text-slate-600 dark:text-gray-400">
                    <span>Freelancer Reward:</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">৳{freelancerReward.toFixed(2)} / task</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-gray-800 flex justify-between items-baseline">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">Total Amount:</span>
                  <span className="text-2xl font-black text-teal-700 dark:text-teal-400">৳{totalCost.toFixed(2)}</span>
                </div>

                <button
                  type="button"
                  onClick={() => navigate('/register')}
                  className="w-full mt-4 py-3 rounded text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                  <span>{t('calc_btn_order')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
