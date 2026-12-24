// ==============================================================================
// Orchestrator Page: Freelancer Dashboard
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Modular section-based architecture.
// ==============================================================================

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api.js';
import { useNotification } from '../context/NotificationContext.jsx';
import { Navbar } from '../components/common/Navbar.jsx';
import { Footer } from '../components/common/Footer.jsx';
import { FreelancerOverviewSection } from '../components/freelancer/FreelancerOverviewSection.jsx';
import { AvailableJobsSection } from '../components/freelancer/AvailableJobsSection.jsx';
import { TaskSubmissionModal } from '../components/freelancer/TaskSubmissionModal.jsx';
import { MyTasksSection } from '../components/freelancer/MyTasksSection.jsx';
import { PostPromoTaskSection } from '../components/freelancer/PostPromoTaskSection.jsx';
import { WalletWithdrawSection } from '../components/freelancer/WalletWithdrawSection.jsx';
import { TotalEarnLeaderboardSection } from '../components/freelancer/TotalEarnLeaderboardSection.jsx';
import { useRealtimeSync } from '../hooks/useRealtimeSync.js';
import { DB_TABLES } from '../config/dbFields.js';

export const FreelancerDashboardPage = () => {
  const { user, wallet, profile, isAuthenticated, isFreelancer, isAdmin, refreshProfile, isLoading: authLoading } = useAuth();
  const tabSectionRef = useRef(null);

  const scrollToTab = (tab) => {
    setActiveTab(tab);
    requestAnimationFrame(() => {
      if (tabSectionRef.current) {
        tabSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };
  const { showToast, showAlertModal } = useNotification();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('jobs'); // 'jobs' | 'my-tasks' | 'wallet' | 'promo'
  const [jobs, setJobs] = useState([]);
  const [isLoadingJobs, setIsLoadingJobs] = useState(true);
  const [submittingJob, setSubmittingJob] = useState(null);

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || (!isFreelancer && !isAdmin))) {
      navigate('/login');
    }
  }, [isAuthenticated, isFreelancer, isAdmin, authLoading, navigate]);

  const loadJobs = async (silent = false) => {
    if (!silent) setIsLoadingJobs(true);
    try {
      const res = await api.getAvailableJobs();
      if (res.success) setJobs(res.jobs || []);
    } catch (err) {
      console.warn('[Jobs] Error loading marketplace jobs:', err.message);
    } finally {
      if (!silent) setIsLoadingJobs(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadJobs();
    }
  }, [isAuthenticated]);

  useRealtimeSync(
    [DB_TABLES.PROMOTION_TASKS, DB_TABLES.TASK_ASSIGNMENTS, DB_TABLES.TASK_PROOFS, DB_TABLES.WALLETS, DB_TABLES.WITHDRAWALS],
    () => {
      loadJobs(true);
      refreshProfile();
    },
    isAuthenticated
  );

  const handleClaimJob = async (taskId) => {
    try {
      const targetJob = jobs.find(j => j.id === taskId);
      const res = await api.claimJob(taskId);
      if (res.success) {
        showToast(res.message, 'success');
        loadJobs();
        refreshProfile();
        // Immediately open proof submission form modal upon claiming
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
        message: err.message || 'Slot might already be claimed.',
        type: 'danger'
      });
    }
  };

  if (authLoading) return null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-gray-100 transition-colors">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Section 1: Multi-Wallet Overview (Promotion, Pending, Available, Withdrawable) */}
        <FreelancerOverviewSection
          wallet={wallet || {}}
          profile={profile || {}}
          onWithdrawClick={() => scrollToTab('wallet')}
          onPostPromoClick={() => scrollToTab('promo')}
        />

        {/* Dashboard Navigation Tabs */}
        <div
          ref={tabSectionRef}
          className="scroll-mt-28 flex border-b border-slate-200 dark:border-gray-800 gap-6 text-sm font-semibold overflow-x-auto"
        >
          <button
            type="button"
            onClick={() => setActiveTab('jobs')}
            className={`pb-3 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'jobs'
                ? 'border-teal-700 text-teal-700 dark:text-teal-400 font-bold'
                : 'border-transparent text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Available Micro Jobs
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('my-tasks')}
            className={`pb-3 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'my-tasks'
                ? 'border-teal-700 text-teal-700 dark:text-teal-400 font-bold'
                : 'border-transparent text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            My Daily Tasks
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('wallet')}
            className={`pb-3 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'wallet'
                ? 'border-teal-700 text-teal-700 dark:text-teal-400 font-bold'
                : 'border-transparent text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Wallets & Cashout
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('promo')}
            className={`pb-3 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'promo'
                ? 'border-teal-700 text-teal-700 dark:text-teal-400 font-bold'
                : 'border-transparent text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Post Campaign (Using ৳100 Bonus)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('earnings')}
            className={`pb-3 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'earnings'
                ? 'border-teal-700 text-teal-700 dark:text-teal-400 font-bold'
                : 'border-transparent text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Total Earn &amp; Top 50
          </button>
        </div>

        {/* Section 2: Available Jobs Marketplace */}
        {activeTab === 'jobs' && (
          <AvailableJobsSection
            jobs={jobs}
            isLoading={isLoadingJobs}
            onClaimJob={handleClaimJob}
            onSubmitProofClick={(job) => setSubmittingJob(job)}
          />
        )}

        {/* Section 3: My Claimed Tasks & Verification Status */}
        {activeTab === 'my-tasks' && (
          <MyTasksSection
            onSubmitProofClick={(job) => setSubmittingJob(job)}
          />
        )}

        {/* Section 4: Multi-Wallet & Withdrawal Form */}
        {activeTab === 'wallet' && (
          <WalletWithdrawSection
            onWithdrawalSuccess={() => {
              refreshProfile();
            }}
          />
        )}

        {/* Section 5: Post Promotion Campaign using Promotion Balance */}
        {activeTab === 'promo' && (
          <PostPromoTaskSection
            promotionBalance={wallet?.promotion_balance || 0}
            onTaskPosted={(newPromoBal) => {
              refreshProfile();
              setActiveTab('jobs');
            }}
          />
        )}

        {/* Section 6: Total Earn Breakdown & Top 50 Earners Leaderboard */}
        {activeTab === 'earnings' && <TotalEarnLeaderboardSection />}

        {/* Proof Submission Dialog Modal */}
        {submittingJob && (
          <TaskSubmissionModal
            job={submittingJob}
            onClose={() => setSubmittingJob(null)}
            onSuccess={() => {
              setSubmittingJob(null);
              loadJobs();
              refreshProfile();
            }}
          />
        )}
      </main>

      <Footer />
    </div>
  );
};

export default FreelancerDashboardPage;
