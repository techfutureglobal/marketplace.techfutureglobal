// ==============================================================================
// Admin Component: Dynamic Website Settings (CMS) (100% English UI)
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// Controls Global Headings, Bonuses, Announcement Notices, and Brand Colors.
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { useNotification } from '../../context/NotificationContext.jsx';
import { Settings, Save, Sparkles, CheckCircle } from 'lucide-react';
import { Skeleton } from '../common/Skeleton.jsx';

export const DynamicSettingsCMSSection = () => {
  const { showToast } = useNotification();
  const [settings, setSettings] = useState({
    site_name: '',
    site_tagline: '',
    hero_headline: '',
    hero_subheadline: '',
    announcement_notice: '',
    freelancer_signup_bonus: '100.00',
    freelancer_compulsory_contribution: '500.00',
    withdrawal_contribution_percent: '10.00',
    min_withdrawal_amount: '200.00',
    contact_email: '',
    contact_phone: '',
    brand_primary_color: '#0f766e',
    brand_accent_color: '#0284c7'
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    api.getCmsSettings().then(res => {
      if (res.success && res.settings) {
        setSettings(res.settings);
      }
      setIsLoading(false);
    });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSettings(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await api.updateCmsSettings(settings);
      if (res.success) {
        showToast('Website global settings updated successfully!', 'success');
      }
    } catch (err) {
      showToast(err.message || 'Failed to update CMS settings.', 'danger');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded p-6 space-y-4">
        <Skeleton className="h-6 w-1/4" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex justify-between items-center pb-4 border-b border-slate-200 dark:border-gray-800">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-teal-700 dark:text-teal-400" />
            Global Website Settings & CMS
          </h3>
          <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
            Dynamically update headlines, bonuses, contact numbers, and brand colors without redeploying code
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Brand Identity */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1">
              Marketplace Name
            </label>
            <input
              type="text"
              name="site_name"
              value={settings.site_name}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1">
              Tagline
            </label>
            <input
              type="text"
              name="site_tagline"
              value={settings.site_tagline}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-600"
            />
          </div>
        </div>

        {/* Global Announcement Notice Bar */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1">
            Announcement Bar Notice
          </label>
          <input
            type="text"
            name="announcement_notice"
            value={settings.announcement_notice}
            onChange={handleChange}
            className="w-full px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-600"
          />
        </div>

        {/* Hero Section Headlines */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1">
              Hero Section Main Headline
            </label>
            <input
              type="text"
              name="hero_headline"
              value={settings.hero_headline}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1">
              Hero Section Subheadline
            </label>
            <input
              type="text"
              name="hero_subheadline"
              value={settings.hero_subheadline}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-600"
            />
          </div>
        </div>

        {/* Financial Rules & Thresholds */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1">
              Freelancer Signup Bonus (৳)
            </label>
            <input
              type="number"
              step="10"
              name="freelancer_signup_bonus"
              value={settings.freelancer_signup_bonus}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm font-bold font-mono focus:outline-none focus:border-teal-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1">
              Compulsory Contribution (৳)
            </label>
            <input
              type="number"
              step="50"
              name="freelancer_compulsory_contribution"
              value={settings.freelancer_compulsory_contribution}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm font-bold font-mono focus:outline-none focus:border-teal-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1">
              Withdrawal Contribution (%)
            </label>
            <input
              type="number"
              step="1"
              name="withdrawal_contribution_percent"
              value={settings.withdrawal_contribution_percent}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm font-bold font-mono focus:outline-none focus:border-teal-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1">
              Min Withdrawal (৳)
            </label>
            <input
              type="number"
              step="50"
              name="min_withdrawal_amount"
              value={settings.min_withdrawal_amount}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm font-bold font-mono focus:outline-none focus:border-teal-600"
            />
          </div>
        </div>

        {/* Contact Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1">
              Support Email
            </label>
            <input
              type="email"
              name="contact_email"
              value={settings.contact_email}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1">
              Support Phone (Helpline)
            </label>
            <input
              type="text"
              name="contact_phone"
              value={settings.contact_phone}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-600"
            />
          </div>
        </div>

        {/* Brand Solid Colors (Zero Gradients) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1">
              Primary Brand Solid Hex Color
            </label>
            <div className="flex gap-2 items-center">
              <input
                type="color"
                name="brand_primary_color"
                value={settings.brand_primary_color}
                onChange={handleChange}
                className="w-10 h-10 p-0 border border-slate-300 rounded cursor-pointer"
              />
              <input
                type="text"
                name="brand_primary_color"
                value={settings.brand_primary_color}
                onChange={handleChange}
                className="flex-1 px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-xs font-mono font-bold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1">
              Accent Brand Solid Hex Color
            </label>
            <div className="flex gap-2 items-center">
              <input
                type="color"
                name="brand_accent_color"
                value={settings.brand_accent_color}
                onChange={handleChange}
                className="w-10 h-10 p-0 border border-slate-300 rounded cursor-pointer"
              />
              <input
                type="text"
                name="brand_accent_color"
                value={settings.brand_accent_color}
                onChange={handleChange}
                className="flex-1 px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-xs font-mono font-bold"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2.5 rounded text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 transition-colors flex items-center gap-2 shadow-sm disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          <span>{isSubmitting ? 'Saving Settings...' : 'Save All Settings'}</span>
        </button>
      </form>
    </div>
  );
};
