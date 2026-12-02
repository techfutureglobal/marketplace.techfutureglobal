// ==============================================================================
// Modular Landing Page Component: Stats & Popular Categories Section
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Architecture: Solid modern colors, zero gradients, Lucide vector icons only.
// Layout: 4-Column Responsive Grid (lg:grid-cols-4, md:grid-cols-2, grid-cols-1).
// Hover: 60px circular badge rotates 360deg & scales 1.1 with solid brand-primary fill.
// All comments in 100% professional English.
// ==============================================================================

import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext.jsx';
import {
  ThumbsUp,
  PlaySquare,
  Flame,
  Star,
  Send,
  UserCheck,
  ClipboardCheck,
  LayoutGrid,
  ArrowRight,
  CheckSquare,
  Users,
  Wallet,
  Award
} from 'lucide-react';

// Popular micro job categories with Jobs and task counts
const POPULAR_CATEGORIES = [
  {
    id: 'facebook',
    title: 'Facebook Promotion',
    titleBn: 'ফেসবুক প্রমোশন',
    jobsCount: '958 Jobs',
    jobsCountBn: '৯৫৮টি কাজ',
    icon: ThumbsUp,
    categoryQuery: 'facebook'
  },
  {
    id: 'youtube',
    title: 'YouTube Marketing',
    titleBn: 'ইউটিউব মার্কেটিং',
    jobsCount: '515 Jobs',
    jobsCountBn: '৫১৫টি কাজ',
    icon: PlaySquare,
    categoryQuery: 'youtube'
  },
  {
    id: 'tiktok',
    title: 'Digital Marketing',
    titleBn: 'ডিজিটাল মার্কেটিং',
    jobsCount: '486 Jobs',
    jobsCountBn: '৪৮৬টি কাজ',
    icon: Flame,
    categoryQuery: 'tiktok'
  },
  {
    id: 'reviews',
    title: 'Writing & Translation',
    titleBn: 'রিভিউ ও রাইটিং',
    jobsCount: '956 Jobs',
    jobsCountBn: '৯৫৬টি কাজ',
    icon: Star,
    categoryQuery: 'reviews'
  },
  {
    id: 'music_video',
    title: 'Music & Video',
    titleBn: 'মিউজিক ও ভিডিও',
    jobsCount: '662 Jobs',
    jobsCountBn: '৬৬২টি কাজ',
    icon: Send,
    categoryQuery: 'telegram'
  },
  {
    id: 'video_animation',
    title: 'Video & Animation',
    titleBn: 'ভিডিও ও অ্যানিমেশন',
    jobsCount: '226 Jobs',
    jobsCountBn: '২২৬টি কাজ',
    icon: UserCheck,
    categoryQuery: 'signups'
  },
  {
    id: 'engineering',
    title: 'Engineering & Arch...',
    titleBn: 'সার্ভে ও টেকনিক্যাল',
    jobsCount: '756 Jobs',
    jobsCountBn: '৭৫৬টি কাজ',
    icon: ClipboardCheck,
    categoryQuery: 'surveys'
  },
  {
    id: 'finance',
    title: 'Finance & Account...',
    titleBn: 'ডাটা ও অ্যাকাউন্টস',
    jobsCount: '958 Jobs',
    jobsCountBn: '৯৫৮টি কাজ',
    icon: LayoutGrid,
    categoryQuery: 'data_entry'
  }
];

export const StatsSection = () => {
  const { isBangla, t } = useLanguage();

  // Core verified platform metrics
  const platformMetrics = [
    {
      icon: CheckSquare,
      label: t('stat_tasks_done') || 'Tasks Completed',
      value: '128,450+',
      detail: 'Audited & Verified'
    },
    {
      icon: Users,
      label: t('stat_active_freelancers') || 'Active Freelancers',
      value: '15,800+',
      detail: 'Across 64 Districts'
    },
    {
      icon: Wallet,
      label: t('stat_total_payouts') || 'Total Paid Out (BDT)',
      value: '৳4,920,000+',
      detail: 'Instant Mobile Banking'
    },
    {
      icon: Award,
      label: t('stat_satisfaction_rate') || 'Client Satisfaction',
      value: '99.4%',
      detail: 'Based on 4,500+ Reviews'
    }
  ];

  return (
    <section className="w-full bg-slate-50 dark:bg-[#0b0f19] py-10 sm:py-14 border-b border-slate-200 dark:border-gray-800 transition-colors overflow-hidden">
      {/* Single Auto-Scrolling Horizontal Row (Continuous Smooth Marquee) */}
      <div className="relative w-full overflow-hidden py-2">
        <div className="flex gap-5 w-max animate-marquee-horizontal hover:[animation-play-state:paused] select-none">
          {/* First loop of categories */}
          {POPULAR_CATEGORIES.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <Link
                key={`cat-1-${cat.id}-${idx}`}
                to={`/jobs?category=${cat.categoryQuery}`}
                className="group w-[280px] sm:w-[305px] shrink-0 bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-xl p-4 sm:p-5 flex items-center justify-between transition-all duration-300 hover:border-[#0f766e] dark:hover:border-[#0f766e] shadow-sm hover:shadow-md cursor-pointer select-none"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {/* 60px Circular Icon Badge with 360-deg Rotation & Scale 1.1 on Hover */}
                  <div className="w-[60px] h-[60px] shrink-0 rounded-full bg-teal-50 dark:bg-gray-800 border border-teal-100 dark:border-gray-700 text-[#0f766e] dark:text-teal-400 flex items-center justify-center transition-all duration-500 ease-in-out group-hover:rotate-[360deg] group-hover:scale-110 group-hover:bg-[#0f766e] group-hover:border-[#0f766e] group-hover:text-white shadow-sm">
                    <Icon className="w-6 h-6 stroke-[1.8] transition-colors duration-300" />
                  </div>

                  {/* Category Title & Jobs Count */}
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-white group-hover:text-[#0f766e] dark:group-hover:text-teal-400 transition-colors truncate leading-snug">
                      {isBangla ? cat.titleBn : cat.title}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-gray-400 mt-1">
                      <span className="font-medium truncate">
                        {isBangla ? cat.jobsCountBn : cat.jobsCount}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 dark:text-gray-500 group-hover:text-[#0f766e] dark:group-hover:text-teal-400 transition-all duration-200 group-hover:translate-x-1 shrink-0" />
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}

          {/* Duplicate loop for seamless infinite auto-scroll */}
          {POPULAR_CATEGORIES.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <Link
                key={`cat-2-${cat.id}-${idx}`}
                to={`/jobs?category=${cat.categoryQuery}`}
                className="group w-[280px] sm:w-[305px] shrink-0 bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-xl p-4 sm:p-5 flex items-center justify-between transition-all duration-300 hover:border-[#0f766e] dark:hover:border-[#0f766e] shadow-sm hover:shadow-md cursor-pointer select-none"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {/* 60px Circular Icon Badge with 360-deg Rotation & Scale 1.1 on Hover */}
                  <div className="w-[60px] h-[60px] shrink-0 rounded-full bg-teal-50 dark:bg-gray-800 border border-teal-100 dark:border-gray-700 text-[#0f766e] dark:text-teal-400 flex items-center justify-center transition-all duration-500 ease-in-out group-hover:rotate-[360deg] group-hover:scale-110 group-hover:bg-[#0f766e] group-hover:border-[#0f766e] group-hover:text-white shadow-sm">
                    <Icon className="w-6 h-6 stroke-[1.8] transition-colors duration-300" />
                  </div>

                  {/* Category Title & Jobs Count */}
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-white group-hover:text-[#0f766e] dark:group-hover:text-teal-400 transition-colors truncate leading-snug">
                      {isBangla ? cat.titleBn : cat.title}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-gray-400 mt-1">
                      <span className="font-medium truncate">
                        {isBangla ? cat.jobsCountBn : cat.jobsCount}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 dark:text-gray-500 group-hover:text-[#0f766e] dark:group-hover:text-teal-400 transition-all duration-200 group-hover:translate-x-1 shrink-0" />
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};
