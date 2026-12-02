// ==============================================================================
// Modular Landing Page Component: How It Works Section
// Style Inspiration: "Need something done?" 4-Column Minimalist Flow
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Architecture: Solid modern colors, zero gradients, Lucide vector icons only.
// All comments in 100% professional English.
// ==============================================================================

import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext.jsx';
import {
  Laptop,
  UserCheck,
  ShieldCheck,
  Headphones,
  ArrowRight
} from 'lucide-react';

export const HowItWorksSection = () => {
  const { isBangla } = useLanguage();

  // 4 Core Steps modeled after the minimalist workflow design
  const steps = [
    {
      id: 'step1',
      icon: Laptop,
      title: 'Post a job',
      titleBn: 'জব পোস্ট করুন',
      desc: "It's fast and easy to post a job. Simply select your platform, fill in requirements, and set target quantity.",
      descBn: 'সহজেই কাজ পোস্ট করুন। প্ল্যাটফর্ম নির্বাচন করে কাজের শিরোনাম, বিস্তারিত বিবরণ এবং পরিমাণ নির্ধারণ করুন।'
    },
    {
      id: 'step2',
      icon: UserCheck,
      title: 'Choose freelancers',
      titleBn: 'ফ্রিল্যান্সারদের কাজ সম্পন্ন',
      desc: 'Verified freelancers across Bangladesh claim available slots and complete tasks with screenshot evidence.',
      descBn: 'সারা বাংলাদেশের ভেরিফাইড কর্মীরা সরাসরি কাজ ক্লেইম করে সম্পন্ন করে এবং স্ক্রিনশট প্রুফ জমা দেয়।'
    },
    {
      id: 'step3',
      icon: ShieldCheck,
      title: 'Pay safely',
      titleBn: 'নিরাপদ পেমেন্ট ও এসক্রো',
      desc: 'Pay with bKash, Nagad, or Rocket. Your funds remain in secure escrow until you audit and approve the proofs.',
      descBn: 'বিকাশ, নগদ বা রকেটে নিরাপদ পেমেন্ট করুন। কাজ যাচাই ও অ্যাপ্রুভ না করা পর্যন্ত আপনার টাকা সুরক্ষিত থাকে।'
    },
    {
      id: 'step4',
      icon: Headphones,
      title: "We're here to help",
      titleBn: '২৪/৭ সার্বক্ষণিক সহায়তা',
      desc: 'Our dedicated support team is available 24/7 to resolve disputes, review proofs, and assist your growth.',
      descBn: 'আপনার যেকোনো সমস্যা, কাজের বিরোধ নিষ্পত্তি বা সহায়তায় আমাদের টিম ২৪/৭ প্রস্তুত রয়েছে।'
    }
  ];

  return (
    <section id="how-it-works" className="w-full bg-white dark:bg-[#0b0f19] py-16 sm:py-20 md:py-24 border-b border-slate-200 dark:border-gray-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header: Minimalist Centered Typography */}
        <div className="text-center max-w-3xl mx-auto mb-14 sm:mb-16">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
            {isBangla ? 'কাজ করিয়ে নিতে চান?' : 'Need something done?'}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-gray-400">
            {isBangla
              ? 'বাংলাদেশের শীর্ষ জনপ্রিয় ও নির্ভরযোগ্য মাইক্রো জব ও সোশ্যাল প্রমোশন সার্ভিস'
              : 'Most viewed and all-time top-selling services'}
          </p>
        </div>

        {/* 4 Minimalist Columns Layout (Matching Reference Screenshot) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.id} className="flex flex-col items-start text-left group">
                
                {/* Clean Line-art Vector Icon in Solid Teal */}
                <div className="text-teal-700 dark:text-teal-400 transition-transform duration-300 group-hover:-translate-y-1">
                  <Icon className="w-8 h-8 sm:w-9 sm:h-9 stroke-[1.8]" />
                </div>

                {/* Step Title */}
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-4 mb-2 tracking-tight group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
                  {isBangla ? step.titleBn : step.title}
                </h3>

                {/* Step Description */}
                <p className="text-xs sm:text-sm text-slate-600 dark:text-gray-400 leading-relaxed">
                  {isBangla ? step.descBn : step.desc}
                </p>

              </div>
            );
          })}
        </div>

        {/* Bottom CTA Link */}
        <div className="mt-14 sm:mt-16 text-center">
          <Link
            to="/register"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-teal-700 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-300 transition-colors group"
          >
            <span>
              {isBangla ? 'আজই আপনার প্রথম ক্যাম্পেইন শুরু করুন' : 'Start your first campaign today'}
            </span>
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>

      </div>
    </section>
  );
};
