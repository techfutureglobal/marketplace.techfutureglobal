// ==============================================================================
// Orchestrator Page: Buyer Dashboard
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Modular section-based architecture.
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api.js';
import { Navbar } from '../components/common/Navbar.jsx';
import { Footer } from '../components/common/Footer.jsx';
import { BuyerOverviewSection } from '../components/buyer/BuyerOverviewSection.jsx';
import { CreateOrderSection } from '../components/buyer/CreateOrderSection.jsx';
import { OrderListSection } from '../components/buyer/OrderListSection.jsx';
import { BuyerPaymentHistorySection } from '../components/buyer/BuyerPaymentHistorySection.jsx';
import { BuyerProofReviewSection } from '../components/buyer/BuyerProofReviewSection.jsx';
import { PaymentSubmitModal } from '../components/buyer/PaymentSubmitModal.jsx';
import { useRealtimeSync } from '../hooks/useRealtimeSync.js';
import { DB_TABLES } from '../config/dbFields.js';

export const BuyerDashboardPage = () => {
  const { user, isAuthenticated, isBuyer, isAdmin, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'create' | 'payments'
  const [payingOrder, setPayingOrder] = useState(null);

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || (!isBuyer && !isAdmin))) {
      navigate('/login');
    }
  }, [isAuthenticated, isBuyer, isAdmin, authLoading, navigate]);

  const loadData = async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const [ordersRes, pmRes] = await Promise.all([
        api.getMyOrders(),
        api.getPaymentMethods()
      ]);
      if (ordersRes.success) setOrders(ordersRes.orders || []);
      if (pmRes.success) setPaymentMethods(pmRes.payment_methods || []);
    } catch (err) {
      console.warn('[Buyer] Data load failed:', err.message);
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated]);

  useRealtimeSync(
    [DB_TABLES.BUYER_ORDERS, DB_TABLES.ORDER_PAYMENTS, DB_TABLES.PROMOTION_TASKS, DB_TABLES.TASK_PROOFS],
    () => loadData(true),
    isAuthenticated
  );

  const handleOrderCreated = (newOrder) => {
    setOrders(prev => [newOrder, ...prev]);
    setActiveTab('orders');
    // Open payment modal directly
    setPayingOrder(newOrder);
  };

  if (authLoading) return null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-gray-100 transition-colors">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Section 1: Buyer Metrics Overview */}
        <BuyerOverviewSection
          orders={orders}
          onNewOrderClick={() => setActiveTab('create')}
        />

        {/* Dashboard Navigation Tabs */}
        <div className="flex border-b border-slate-200 dark:border-gray-800 gap-6 text-sm font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`pb-3 border-b-2 transition-colors ${
              activeTab === 'orders'
                ? 'border-teal-700 text-teal-700 dark:text-teal-400 font-bold'
                : 'border-transparent text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            My Campaigns ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('create')}
            className={`pb-3 border-b-2 transition-colors ${
              activeTab === 'create'
                ? 'border-teal-700 text-teal-700 dark:text-teal-400 font-bold'
                : 'border-transparent text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            + Create Campaign
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('payments')}
            className={`pb-3 border-b-2 transition-colors ${
              activeTab === 'payments'
                ? 'border-teal-700 text-teal-700 dark:text-teal-400 font-bold'
                : 'border-transparent text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Payment History
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('proofs')}
            className={`pb-3 border-b-2 transition-colors ${
              activeTab === 'proofs'
                ? 'border-teal-700 text-teal-700 dark:text-teal-400 font-bold'
                : 'border-transparent text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Proof Reviews
          </button>
        </div>

        {/* Section 2: Create Order Form */}
        {activeTab === 'create' && (
          <CreateOrderSection onOrderCreated={handleOrderCreated} />
        )}

        {/* Section 3: Orders List with Live Progress Bar */}
        {activeTab === 'orders' && (
          <OrderListSection
            orders={orders}
            isLoading={isLoading}
            onPayClick={(order) => setPayingOrder(order)}
          />
        )}

        {/* Section 4: Payment Submissions History */}
        {activeTab === 'payments' && (
          <BuyerPaymentHistorySection />
        )}

        {/* Section 5: Freelancer Task Proof Reviews (Buyer Approval) */}
        {activeTab === 'proofs' && (
          <BuyerProofReviewSection onProofVerified={loadData} />
        )}

        {/* Payment Submission Dialog Modal */}
        {payingOrder && (
          <PaymentSubmitModal
            order={payingOrder}
            paymentMethods={paymentMethods}
            onClose={() => setPayingOrder(null)}
            onSuccess={() => {
              setPayingOrder(null);
              loadData();
            }}
          />
        )}
      </main>

      <Footer />
    </div>
  );
};

export default BuyerDashboardPage;
