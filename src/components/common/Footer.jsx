// ==============================================================================
// Modular Footer Component
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Includes legal compliance links, payment gateway indicators, and contact details.
// ==============================================================================

import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { Briefcase, ShieldCheck, Mail, Phone, MapPin } from 'lucide-react';
import { PLATFORM_CONFIG } from '../../config/dbConfig.js';

export const Footer = () => {
  const { t } = useLanguage();

  return (
    <footer className="w-full bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Column 1: Brand Info */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded bg-teal-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                <Briefcase className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">
                MicroJob<span className="text-teal-400">BD</span>
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              {t('footer_tagline')}
            </p>
            <div className="pt-2 flex items-center gap-2 text-xs text-emerald-400 font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>100% Verified Tasks & Secure BDT Payouts</span>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">
              {t('footer_quick_links')}
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/jobs" className="hover:text-teal-400 transition-colors">
                  {t('nav_jobs')}
                </Link>
              </li>
              <li>
                <a href="/#pricing-rates" className="hover:text-teal-400 transition-colors">
                  {t('nav_rates')}
                </a>
              </li>
              <li>
                <a href="/#how-it-works" className="hover:text-teal-400 transition-colors">
                  {t('nav_how_it_works')}
                </a>
              </li>
              <li>
                <Link to="/register" className="hover:text-teal-400 transition-colors">
                  {t('nav_register')}
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-teal-400 transition-colors">
                  {t('nav_login')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Legal & Compliance */}
          <div>
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">
              {t('footer_legal')}
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/terms" className="hover:text-teal-400 transition-colors">
                  {t('footer_terms')}
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-teal-400 transition-colors">
                  {t('footer_privacy')}
                </Link>
              </li>
              <li>
                <Link to="/refund-policy" className="hover:text-teal-400 transition-colors">
                  {t('footer_refund')}
                </Link>
              </li>
              <li>
                <Link to="/freelancer-agreement" className="hover:text-teal-400 transition-colors">
                  {t('footer_freelancer_agreement')}
                </Link>
              </li>
              <li>
                <Link to="/buyer-agreement" className="hover:text-teal-400 transition-colors">
                  {t('footer_buyer_agreement')}
                </Link>
              </li>
              <li>
                <Link to="/cookie-policy" className="hover:text-teal-400 transition-colors">
                  {t('footer_cookie')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Payment Methods */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase">
              {t('footer_payment_notice')}
            </h4>
            <div className="flex flex-wrap gap-2 text-xs font-semibold">
              <span className="px-2.5 py-1 bg-rose-950 text-rose-300 border border-rose-800 rounded">
                bKash
              </span>
              <span className="px-2.5 py-1 bg-orange-950 text-orange-300 border border-orange-800 rounded">
                Nagad
              </span>
              <span className="px-2.5 py-1 bg-purple-950 text-purple-300 border border-purple-800 rounded">
                Rocket
              </span>
              <span className="px-2.5 py-1 bg-blue-950 text-blue-300 border border-blue-800 rounded">
                Upay
              </span>
            </div>

            <div className="pt-2 space-y-2 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-teal-400" />
                <span>{PLATFORM_CONFIG.SUPPORT_EMAIL}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-teal-400" />
                <span>{PLATFORM_CONFIG.SUPPORT_PHONE}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-teal-400" />
                <span>Dhaka, Bangladesh</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-slate-800 text-center sm:flex sm:justify-between sm:items-center text-xs text-slate-500">
          <p>© {new Date().getFullYear()} MicroJob BD. {t('footer_copyright')}</p>
          <p className="mt-2 sm:mt-0">Enterprise Grade • High Concurrency • Multi-Balance Ledger</p>
        </div>
      </div>
    </footer>
  );
};
