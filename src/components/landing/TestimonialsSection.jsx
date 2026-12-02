// ==============================================================================
// Modular Landing Page Component: Testimonials Section
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// ==============================================================================

import React from 'react';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { Star, UserCheck } from 'lucide-react';

export const TestimonialsSection = () => {
  const { t } = useLanguage();

  const reviews = [
    {
      name: 'Tanvir Ahmed',
      role: 'E-commerce Brand Owner, Dhaka',
      comment: 'Ordered 500 Facebook page likes and shares for my apparel shop. Every single action was completed by genuine Bangladeshi profiles within 3 hours. Phenomenal platform!',
      rating: 5
    },
    {
      name: 'Sumaiya Akter',
      role: 'Student & Freelancer, Sylhet',
      comment: 'I earn ৳300 to ৳500 daily doing micro jobs between my classes. The ৳100 signup bonus helped me test out campaigns, and my bKash withdrawals always arrive right on time.',
      rating: 5
    },
    {
      name: 'Mahfuzur Rahman',
      role: 'Content Creator, Chittagong',
      comment: 'Needed watch time and subscribers for my new YouTube channel. MicroJob BD made it painless with transparent pricing and live progress tracking.',
      rating: 5
    }
  ];

  return (
    <section className="w-full bg-slate-50 dark:bg-[#0b0f19] py-16 md:py-24 border-b border-slate-200 dark:border-gray-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {t('testimonials_title')}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-gray-300 leading-relaxed">
            {t('testimonials_subtitle')}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          {reviews.map((rev, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded p-6 shadow-sm flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex gap-1 text-amber-500">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-500" />
                  ))}
                </div>
                <p className="text-sm text-slate-700 dark:text-gray-300 italic leading-relaxed">
                  "{rev.comment}"
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-gray-800 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-400 flex items-center justify-center font-bold text-xs">
                  <UserCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                    {rev.name}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-gray-400">
                    {rev.role}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
