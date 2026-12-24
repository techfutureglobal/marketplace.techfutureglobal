// ==============================================================================
// Modular Landing Page Component: Live Tasks Section
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// Features category filter pills directly above the live micro jobs grid.
// Syncs reactive state with Navbar Tier 3 sticky category bar.
// STRICT RULE: Uses live API data with clean UI Skeleton & EmptyState. No mock arrays.
// All comments in 100% professional English.
// ==============================================================================

import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { api } from '../../services/api.js';
import { CardSkeleton } from '../common/Skeleton.jsx';
import { EmptyState } from '../common/EmptyState.jsx';
import { ArrowRight, ChevronRight, CheckCircle2, Clock, ExternalLink } from 'lucide-react';
import { useRealtimeSync } from '../../hooks/useRealtimeSync.js';
import { DB_TABLES } from '../../config/dbFields.js';

// Category filter pills matching the reference mockup
const CATEGORIES = [
  {
    id: 'graphics',
    label: 'Graphics & Design',
    labelBn: 'গ্রাফিক্স ও ডিজাইন',
    keywords: ['graphic', 'design', 'logo', 'banner', 'image', 'photo', 'vector', 'edit', 'thumbnail', 'canva', 'ui']
  },
  {
    id: 'tech',
    label: 'Programming & Tech',
    labelBn: 'প্রোগ্রামিং ও টেক',
    keywords: ['programming', 'tech', 'code', 'web', 'app', 'developer', 'qa', 'test', 'install', 'software', 'site']
  },
  {
    id: 'marketing',
    label: 'Digital Marketing',
    labelBn: 'ডিজিটাল মার্কেটিং',
    keywords: ['marketing', 'facebook', 'youtube', 'tiktok', 'social', 'promote', 'like', 'share', 'follow', 'seo', 'traffic', 'ads', 'telegram', 'whatsapp', 'instagram']
  },
  {
    id: 'writing',
    label: 'Writing & Translation',
    labelBn: 'রাইটিং ও অনুবাদ',
    keywords: ['writing', 'translation', 'article', 'content', 'review', 'blog', 'proofread', 'type', 'survey']
  },
  {
    id: 'video',
    label: 'Video & Animation',
    labelBn: 'ভিডিও ও অ্যানিমেশন',
    keywords: ['video', 'animation', 'reels', 'shorts', 'youtube', 'tiktok', 'watch', 'editing', 'clip']
  },
  {
    id: 'ai',
    label: 'AI Services',
    labelBn: 'এআই সার্ভিসেস',
    keywords: ['ai', 'gpt', 'chatgpt', 'prompt', 'bot', 'midjourney', 'machine', 'automation', 'data']
  },
  {
    id: 'audio',
    label: 'Music & Audio',
    labelBn: 'মিউজিক ও অডিও',
    keywords: ['music', 'audio', 'voice', 'sound', 'podcast', 'song', 'listen']
  }
];

export const LiveTasksSection = () => {
  const { t, isBangla } = useLanguage();
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Active category filter pill (defaults to first item: Graphics & Design)
  const [activeCategory, setActiveCategory] = useState('Graphics & Design');
  const pillsContainerRef = useRef(null);

  // Synchronize category state when clicked from navbar Tier 3
  useEffect(() => {
    const handleCategorySync = (e) => {
      if (e.detail) {
        setActiveCategory(e.detail);
      }
    };
    window.addEventListener('marketplace-category-change', handleCategorySync);
    return () => window.removeEventListener('marketplace-category-change', handleCategorySync);
  }, []);

  const handleCategorySelect = (catLabel) => {
    setActiveCategory(catLabel);
    window.dispatchEvent(new CustomEvent('marketplace-category-change', { detail: catLabel }));
  };

  const fetchLiveTasks = (silent = false) => {
    if (!silent) setIsLoading(true);
    api.getLiveTasks()
      .then(res => {
        if (res.success) {
          setTasks(res.tasks || []);
        }
      })
      .catch(() => {
        if (!silent) setTasks([]);
      })
      .finally(() => {
        if (!silent) setIsLoading(false);
      });
  };

  useEffect(() => {
    fetchLiveTasks(false);
  }, []);

  useRealtimeSync([DB_TABLES.PROMOTION_TASKS], () => fetchLiveTasks(true), true);

  // Scroll categories container to the right
  const handleScrollRight = () => {
    if (pillsContainerRef.current) {
      pillsContainerRef.current.scrollBy({ left: 240, behavior: 'smooth' });
    }
  };

  // Filter tasks based on active category keywords
  const currentCategoryObj = CATEGORIES.find(c => c.label === activeCategory);
  const filteredTasks = tasks.filter(task => {
    if (!currentCategoryObj || !currentCategoryObj.keywords) return true;
    const searchCorpus = `${task.category || ''} ${task.platform || ''} ${task.title || ''} ${task.proof_instructions || ''}`.toLowerCase();
    return currentCategoryObj.keywords.some(k => searchCorpus.includes(k));
  });

  return (
    <section id="active-micro-jobs" className="w-full bg-slate-50 dark:bg-[#0b0f19] py-16 md:py-24 border-b border-slate-200 dark:border-gray-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {t('live_tasks_title')}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-gray-300">
              {t('live_tasks_subtitle')}
            </p>
          </div>
          <Link
            to="/jobs"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline shrink-0"
          >
            <span>{isBangla ? 'সকল কাজ দেখুন' : 'View All Available Jobs'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* ================================================================= */}
        {/* CATEGORY FILTER PILLS (Directly Above Job Cards - Fiverr Style)   */}
        {/* Tracked by Navbar Tier 3 for dynamic sticky rendering             */}
        {/* ================================================================= */}
        <div id="live-tasks-categories-bar" className="relative mb-8 sm:mb-10 flex items-center gap-2">
          <div
            ref={pillsContainerRef}
            className="flex items-center gap-2 sm:gap-3 overflow-x-auto no-scrollbar scroll-smooth py-1 flex-1"
          >
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.label;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategorySelect(cat.label)}
                  className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold tracking-tight whitespace-nowrap transition-all duration-200 active:scale-95 cursor-pointer select-none ${
                    isActive
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
                      : 'text-slate-800 dark:text-gray-200 hover:bg-slate-200/70 dark:hover:bg-gray-800 font-semibold'
                  }`}
                >
                  {isBangla ? cat.labelBn : cat.label}
                </button>
              );
            })}
          </div>

          {/* Right Scroll Arrow Button */}
          <button
            type="button"
            onClick={handleScrollRight}
            aria-label="Scroll categories right"
            className="w-8 h-8 rounded-full border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-slate-700 dark:text-gray-300 hover:text-slate-950 dark:hover:text-white hover:border-slate-300 dark:hover:border-gray-600 shadow-sm flex items-center justify-center shrink-0 transition-all active:scale-90 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4 stroke-[2]" />
          </button>
        </div>

        {/* Loading State with Clean Skeletons */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        )}

        {/* Empty State when no tasks exist on platform */}
        {!isLoading && tasks.length === 0 && (
          <EmptyState
            title={isBangla ? 'বর্তমানে কোনো সক্রিয় টাস্ক নেই' : 'No active tasks right now'}
            description={
              isBangla
                ? 'সবগুলো মাইক্রো জব স্লট পূরণ হয়ে গেছে। নতুন বায়ার ক্যাম্পেইনের জন্য শীঘ্রই আবার দেখুন।'
                : 'All current micro job slots have been completed. Check back shortly for new buyer campaigns.'
            }
          />
        )}

        {/* Empty State when category filter yields zero tasks */}
        {!isLoading && tasks.length > 0 && filteredTasks.length === 0 && (
          <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-xl p-8 sm:p-12 text-center shadow-sm">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {isBangla
                ? `"${activeCategory}" ক্যাটাগরিতে বর্তমানে কোনো কাজ নেই`
                : `No active jobs in "${activeCategory}" right now`}
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-slate-500 dark:text-gray-400 max-w-md mx-auto">
              {isBangla
                ? 'অন্যান্য ক্যাটাগরি ঘুরে দেখুন অথবা সকল উপলব্ধ কাজ এক সাথে দেখতে পারেন।'
                : 'Try exploring other categories or view all available active micro jobs.'}
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <Link
                to="/jobs"
                className="px-4 py-2 bg-slate-900 hover:bg-black dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs sm:text-sm font-bold rounded-lg transition-colors shadow-sm"
              >
                {isBangla ? 'সব কাজ দেখুন' : 'Explore All Jobs'}
              </Link>
            </div>
          </div>
        )}

        {/* Live Tasks Grid */}
        {!isLoading && filteredTasks.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTasks.map(task => {
              const remaining = Math.max(0, task.total_quantity - task.completed_quantity);
              return (
                <div
                  key={task.id}
                  className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
                >
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                        {task.platform}
                      </span>
                      <span className="text-sm font-extrabold text-emerald-700 dark:text-emerald-400">
                        ৳{Number(task.reward_per_task).toFixed(2)}
                      </span>
                    </div>

                    <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white line-clamp-1">
                      {task.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 dark:text-gray-400 line-clamp-2">
                      {task.proof_instructions}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-gray-800 flex items-center justify-between">
                    <span className="text-xs text-slate-500 dark:text-gray-400">
                      {remaining} slots left
                    </span>
                    <Link
                      to="/login"
                      className="px-3.5 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded transition-colors"
                    >
                      {t('btn_claim_task')}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
