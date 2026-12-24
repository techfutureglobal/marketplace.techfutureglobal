// ==============================================================================
// Micro Jobs Marketplace Directory Page
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Architecture: Solid colors, zero gradients, vector icons only.
// Features category filter pills directly mapped to Navbar Tier 3 categories.
// Live filtering by category keywords, platforms, and search input with instant clear.
// All comments in 100% professional English.
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useNotification } from '../context/NotificationContext.jsx';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar.jsx';
import { Footer } from '../components/common/Footer.jsx';
import { CardSkeleton } from '../components/common/Skeleton.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { TaskSubmissionModal } from '../components/freelancer/TaskSubmissionModal.jsx';
import { Search, ExternalLink, Check, Clock, X, Filter } from 'lucide-react';
import { useRealtimeSync } from '../hooks/useRealtimeSync.js';
import { DB_TABLES } from '../config/dbFields.js';

// Marketplace categories matching Navbar Tier 3 and Landing Page LiveTasksSection
const MARKETPLACE_CATEGORIES = [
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

export const JobsPage = () => {
  const { user, isAuthenticated, isFreelancer, refreshProfile } = useAuth();
  const { showToast, showAlertModal } = useNotification();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [platform, setPlatform] = useState(() => searchParams.get('platform') || 'all');
  const [selectedCategory, setSelectedCategory] = useState(() => searchParams.get('category') || 'all');
  const [search, setSearch] = useState(() => searchParams.get('q') || '');
  const [submittingJob, setSubmittingJob] = useState(null);

  // Synchronize state from URL query parameters
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    const qParam = searchParams.get('q');
    const platformParam = searchParams.get('platform');
    
    if (platformParam) {
      setPlatform(platformParam);
    } else {
      setPlatform('all');
    }

    if (categoryParam) {
      setSelectedCategory(categoryParam);
    } else {
      setSelectedCategory('all');
    }

    if (qParam) {
      setSearch(qParam);
    }
  }, [searchParams]);

  const fetchJobs = async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const res = await api.getAvailableJobs(platform);
      if (res.success) setJobs(res.jobs || []);
    } catch (err) {
      setJobs([]);
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [platform]);

  useRealtimeSync(
    [DB_TABLES.PROMOTION_TASKS, DB_TABLES.TASK_ASSIGNMENTS],
    () => fetchJobs(true),
    true
  );

  // Handle category pill clicks
  const handleCategorySelect = (catId) => {
    setSelectedCategory(catId);
    const newParams = new URLSearchParams(searchParams);
    if (catId === 'all') {
      newParams.delete('category');
    } else {
      newParams.set('category', catId);
    }
    setSearchParams(newParams);
  };

  // Handle platform tab changes
  const handlePlatformSelect = (p) => {
    setPlatform(p);
    const newParams = new URLSearchParams(searchParams);
    if (p === 'all') {
      newParams.delete('platform');
    } else {
      newParams.set('platform', p);
    }
    setSearchParams(newParams);
  };

  const handleClaimJob = async (taskId) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!isFreelancer) {
      showAlertModal({
        title: 'Freelancer Account Required',
        message: 'Only registered freelancers can claim micro jobs. Please register as a freelancer to earn rewards.',
        type: 'warning'
      });
      return;
    }

    try {
      const targetJob = jobs.find(j => j.id === taskId);
      const res = await api.claimJob(taskId);
      if (res.success) {
        showToast(res.message, 'success');
        fetchJobs();
        refreshProfile();
        if (res.assignment) {
          setSubmittingJob({
            ...(targetJob || {}),
            ...res.assignment,
            assignment_id: res.assignment.id,
            title: res.assignment.task_title || targetJob?.title || 'Micro Job',
            proof_instructions: targetJob?.proof_instructions || 'Submit your proof and screenshot below.'
          });
        }
      }
    } catch (err) {
      showAlertModal({
        title: 'Unable to Claim Job',
        message: err.message || 'Slot could not be claimed.',
        type: 'danger'
      });
    }
  };

  // Find active category object if any
  const activeCategoryObj = MARKETPLACE_CATEGORIES.find(
    c => c.id.toLowerCase() === selectedCategory.toLowerCase() ||
         c.label.toLowerCase() === selectedCategory.toLowerCase()
  );

  // Filter jobs by category keywords and search term
  const filteredJobs = jobs.filter(j => {
    // 1. Platform filter
    if (platform !== 'all' && j.platform?.toLowerCase() !== platform.toLowerCase()) {
      return false;
    }

    // 2. Category filter
    if (activeCategoryObj && activeCategoryObj.keywords) {
      const searchCorpus = `${j.category || ''} ${j.platform || ''} ${j.title || ''} ${j.proof_instructions || ''}`.toLowerCase();
      const matchesCategory = activeCategoryObj.keywords.some(k => searchCorpus.includes(k));
      if (!matchesCategory) return false;
    }

    // 3. Search query filter
    if (search.trim()) {
      const term = search.trim().toLowerCase();
      const searchCorpus = `${j.title || ''} ${j.platform || ''} ${j.category || ''} ${j.proof_instructions || ''}`.toLowerCase();
      if (!searchCorpus.includes(term)) return false;
    }

    return true;
  });

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-gray-100 transition-colors">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6 sm:space-y-8">
        
        {/* Header & Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Micro Jobs Marketplace
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-gray-400 mt-1">
              Browse available tasks from verified buyers across Bangladesh. Earn instant BDT upon completion.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative w-full sm:w-72">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search jobs by title or platform..."
                className="w-full pl-9 pr-8 py-2 rounded-lg bg-white dark:bg-gray-900 border border-slate-300 dark:border-gray-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600 transition-all shadow-sm"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 sm:top-3 pointer-events-none" />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Category Filter Pills (Aligned with Navbar Tier 3) */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => handleCategorySelect('all')}
              className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer shadow-sm ${
                selectedCategory === 'all'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'bg-white dark:bg-gray-900 text-slate-700 dark:text-gray-300 border border-slate-200 dark:border-gray-800 hover:bg-slate-100 dark:hover:bg-gray-800'
              }`}
            >
              All Categories
            </button>
            {MARKETPLACE_CATEGORIES.map((cat) => {
              const isCatActive =
                selectedCategory.toLowerCase() === cat.id.toLowerCase() ||
                selectedCategory.toLowerCase() === cat.label.toLowerCase();

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategorySelect(cat.id)}
                  className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer shadow-sm ${
                    isCatActive
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'bg-white dark:bg-gray-900 text-slate-700 dark:text-gray-300 border border-slate-200 dark:border-gray-800 hover:bg-slate-100 dark:hover:bg-gray-800'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Active Filter Status Indicator */}
          {activeCategoryObj && (
            <div className="flex items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800/80 text-teal-800 dark:text-teal-300 text-xs font-semibold">
                <Filter className="w-3.5 h-3.5" />
                <span>Category: <strong>{activeCategoryObj.label}</strong></span>
                <span className="text-teal-600 dark:text-teal-400 font-bold">({filteredJobs.length} jobs)</span>
                <button
                  type="button"
                  onClick={() => handleCategorySelect('all')}
                  aria-label="Remove category filter"
                  className="ml-1 text-teal-600 dark:text-teal-400 hover:text-teal-900 dark:hover:text-white transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            </div>
          )}
        </div>

        {/* Platform Tabs */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase">
          {['all', 'facebook', 'youtube', 'tiktok', 'whatsapp', 'other'].map(p => (
            <button
              key={p}
              type="button"
              onClick={() => handlePlatformSelect(p)}
              className={`px-4 py-1.5 rounded-lg transition-colors cursor-pointer ${
                platform === p
                  ? 'bg-teal-700 text-white shadow-sm'
                  : 'bg-white dark:bg-gray-900 text-slate-700 dark:text-gray-300 border border-slate-200 dark:border-gray-800 hover:bg-slate-100 dark:hover:bg-gray-800'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Jobs Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : filteredJobs.length === 0 ? (
          <EmptyState
            title="No micro jobs found"
            description={
              activeCategoryObj
                ? `No active campaigns found in ${activeCategoryObj.label} right now. Check back soon or browse all categories.`
                : 'Try switching platform filters or check back later for newly approved campaigns.'
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredJobs.map(job => {
              const isClaimed = job.user_status === 'claimed';
              const isSubmitted = job.user_status === 'submitted';
              const isApproved = job.user_status === 'approved';
              const slots = job.remaining_slots !== undefined ? job.remaining_slots : Math.max(0, job.total_quantity - job.claimed_quantity);

              return (
                <div
                  key={job.id}
                  className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                        {job.platform}
                      </span>
                      <span className="text-base font-black text-emerald-700 dark:text-emerald-400">
                        ৳{Number(job.reward_per_task).toFixed(2)}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white line-clamp-1">
                        {job.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600 dark:text-gray-400 line-clamp-3 leading-relaxed">
                        {job.proof_instructions}
                      </p>
                    </div>

                    <div className="pt-2">
                      <a
                        href={job.target_link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-sky-600 dark:text-sky-400 font-medium hover:underline max-w-full truncate"
                      >
                        <span className="truncate">Open Target Link</span>
                        <ExternalLink className="w-3 h-3 flex-shrink-0" />
                      </a>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 dark:border-gray-800 flex items-center justify-between">
                    <span className="text-xs text-slate-500 dark:text-gray-400 font-medium">
                      {slots} slots left
                    </span>

                    {isApproved ? (
                      <span className="px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 rounded flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Completed
                      </span>
                    ) : isSubmitted ? (
                      <span className="px-3 py-1.5 text-xs font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950 rounded flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> Under Review
                      </span>
                    ) : isClaimed ? (
                      <button
                        type="button"
                        onClick={() => setSubmittingJob(job)}
                        className="px-3.5 py-1.5 text-xs font-bold text-white bg-sky-700 hover:bg-sky-800 rounded shadow-sm cursor-pointer"
                      >
                        Submit Proof
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={slots <= 0}
                        onClick={() => handleClaimJob(job.id)}
                        className="px-4 py-1.5 text-xs font-bold text-white bg-teal-700 hover:bg-teal-800 rounded shadow-sm disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        {slots <= 0 ? 'Full' : 'Claim Job'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Proof Submission Modal */}
        {submittingJob && (
          <TaskSubmissionModal
            job={submittingJob}
            onClose={() => setSubmittingJob(null)}
            onSuccess={() => {
              setSubmittingJob(null);
              fetchJobs();
            }}
          />
        )}
      </main>

      <Footer />
    </div>
  );
};

export default JobsPage;
