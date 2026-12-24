// ==============================================================================
// Orchestrator Page: Centralized Admin Dashboard (100% English UI)
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// STRICT MANDATE: Admin Panel must remain 100% in English. Zero Bengali text.
// Modular section-based architecture.
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api.js';
import { Navbar } from '../components/common/Navbar.jsx';
import { Footer } from '../components/common/Footer.jsx';

import { AdminDashboardOverview } from '../components/admin/AdminDashboardOverview.jsx';
import { UserManagementSection } from '../components/admin/UserManagementSection.jsx';
import { OrderVerificationSection } from '../components/admin/OrderVerificationSection.jsx';
import { ProofVerificationSection } from '../components/admin/ProofVerificationSection.jsx';
import { WithdrawalManagementSection } from '../components/admin/WithdrawalManagementSection.jsx';
import { PlatformRatesSection } from '../components/admin/PlatformRatesSection.jsx';
import { RankManagementSection } from '../components/admin/RankManagementSection.jsx';
import { OrderTaskMonitoringSection } from '../components/admin/OrderTaskMonitoringSection.jsx';
import { LeaderboardManagementSection } from '../components/admin/LeaderboardManagementSection.jsx';
import { PaymentGatewaySettingsSection } from '../components/admin/PaymentGatewaySettingsSection.jsx';
import { DynamicSettingsCMSSection } from '../components/admin/DynamicSettingsCMSSection.jsx';
import { ReconciliationReportsSection } from '../components/admin/ReconciliationReportsSection.jsx';
import { AuditLogsSection } from '../components/admin/AuditLogsSection.jsx';
import { useRealtimeSync } from '../hooks/useRealtimeSync.js';
import { DB_TABLES } from '../config/dbFields.js';

export const AdminDashboardPage = () => {
  const { user, isAuthenticated, isAdmin, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || !isAdmin)) {
      navigate('/login');
    }
  }, [isAuthenticated, isAdmin, authLoading, navigate]);

  const fetchOverview = async () => {
    try {
      const res = await api.getAdminOverview();
      if (res.success) setStats(res.stats || {});
    } catch (err) {
      console.warn('[Admin Overview] Failed to fetch:', err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && isAdmin) {
      fetchOverview();
    }
  }, [isAuthenticated, isAdmin]);

  useRealtimeSync(
    [DB_TABLES.USERS, DB_TABLES.BUYER_ORDERS, DB_TABLES.ORDER_PAYMENTS, DB_TABLES.PROMOTION_TASKS, DB_TABLES.TASK_PROOFS, DB_TABLES.WITHDRAWALS],
    fetchOverview,
    isAuthenticated && isAdmin
  );

  if (authLoading) return null;

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'users', label: 'Users' },
    { id: 'payments', label: 'Payments' },
    { id: 'monitoring', label: 'Orders & Tasks' },
    { id: 'proofs', label: 'Task Proofs' },
    { id: 'withdrawals', label: 'Withdrawals' },
    { id: 'rates', label: 'Rates Matrix' },
    { id: 'ranks', label: 'Ranks & Daily Caps' },
    { id: 'leaderboard', label: 'Top 50 Leaderboard' },
    { id: 'gateways', label: 'Payment Gateways' },
    { id: 'cms', label: 'CMS Settings' },
    { id: 'reconciliation', label: 'Reconciliation & Exports' },
    { id: 'audit', label: 'Audit Trail' }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-gray-100 transition-colors">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Navigation Tabs Bar (100% English) */}
        <div className="border-b border-slate-200 dark:border-gray-800 flex gap-4 overflow-x-auto text-xs font-bold uppercase tracking-wider">
          {tabs.map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`pb-3 border-b-2 whitespace-nowrap transition-colors ${
                activeTab === t.id
                  ? 'border-teal-700 text-teal-700 dark:text-teal-400 font-extrabold'
                  : 'border-transparent text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Section 1: Admin Stats Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <AdminDashboardOverview stats={stats} />
            <ReconciliationReportsSection />
          </div>
        )}

        {/* Section 2: User Directory & Status Controls */}
        {activeTab === 'users' && <UserManagementSection />}

        {/* Section 3: Buyer Payment Audit & Auto-publishing */}
        {activeTab === 'payments' && <OrderVerificationSection />}

        {/* Section 3.5: Order & Task Monitoring + Moderation */}
        {activeTab === 'monitoring' && <OrderTaskMonitoringSection />}

        {/* Section 4: Freelancer Task Proof Approvals */}
        {activeTab === 'proofs' && <ProofVerificationSection />}

        {/* Section 5: Freelancer Withdrawal Approvals & Reversals */}
        {activeTab === 'withdrawals' && <WithdrawalManagementSection />}

        {/* Section 6: Platform Rates Matrix */}
        {activeTab === 'rates' && <PlatformRatesSection />}

        {/* Section 6.5: Freelancer Ranks & Daily Earning Caps */}
        {activeTab === 'ranks' && <RankManagementSection />}

        {/* Section 6.8: Top 50 Leaderboard Management */}
        {activeTab === 'leaderboard' && <LeaderboardManagementSection />}

        {/* Section 7: Mobile Banking Gateways Settings */}
        {activeTab === 'gateways' && <PaymentGatewaySettingsSection />}

        {/* Section 8: CMS Global Settings */}
        {activeTab === 'cms' && <DynamicSettingsCMSSection />}

        {/* Section 9: Financial Reconciliation & CSV Exports */}
        {activeTab === 'reconciliation' && <ReconciliationReportsSection />}

        {/* Section 10: Security & System Audit Trail */}
        {activeTab === 'audit' && <AuditLogsSection />}
      </main>

      <Footer />
    </div>
  );
};

export default AdminDashboardPage;
