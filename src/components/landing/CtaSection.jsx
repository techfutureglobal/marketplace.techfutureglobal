// ==============================================================================
// Modular Landing Page Component: Call To Action (CTA) Section
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// ==============================================================================

import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

export const CtaSection = () => {
  const { t } = useLanguage();

  return (
    <section className="w-full bg-teal-900 text-white py-16 md:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight">
          {t('cta_title')}
        </h2>
        <p className="text-base sm:text-lg text-teal-100 max-w-2xl mx-auto leading-relaxed">
          {t('cta_subtitle')}
        </p>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/register"
            className="w-full sm:w-auto px-8 py-3.5 rounded text-sm font-bold text-teal-950 bg-white hover:bg-teal-50 transition-colors shadow-sm"
          >
            {t('cta_btn_buyer')}
          </Link>
          <Link
            to="/register"
            className="w-full sm:w-auto px-8 py-3.5 rounded text-sm font-bold text-white bg-teal-700 hover:bg-teal-800 border border-teal-600 transition-colors shadow-sm flex items-center justify-center gap-2"
          >
            <span>{t('cta_btn_freelancer')}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-teal-200">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-teal-300" />
            <span>Instant Account Setup</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-teal-300" />
            <span>24/7 Priority Support Desk</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-teal-300" />
            <span>bKash, Nagad, Rocket & Upay</span>
          </div>
        </div>
      </div>
    </section>
  );
};
