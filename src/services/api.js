// ==============================================================================
// Centralized API Service Client
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Strictly routes requests through mapped aliases from src/config/dbFields.js.
// ==============================================================================

import { DB_CONFIG } from '../config/dbConfig.js';
import { DB_TABLES, USERS_FIELDS, BUYER_ORDERS_FIELDS, PROMOTION_TASKS_FIELDS, WALLETS_FIELDS } from '../config/dbFields.js';

const API_BASE = DB_CONFIG.apiBaseUrl;

const getStoredToken = () => {
  const localToken = localStorage.getItem('microjob_token');
  if (localToken) {
    const expiresAt = Number(localStorage.getItem('microjob_token_expires_at') || 0);
    if (expiresAt && Date.now() > expiresAt) {
      localStorage.removeItem('microjob_token');
      localStorage.removeItem('microjob_token_expires_at');
      return null;
    }
    return localToken;
  }
  return sessionStorage.getItem('microjob_token');
};

const getAuthHeaders = () => {
  const token = getStoredToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

const handleResponse = async (response) => {
  let data;
  try {
    data = await response.json();
  } catch (err) {
    throw new Error('Unable to parse server response.');
  }

  if (!response.ok) {
    const error = new Error(data.message || 'Operation could not be completed.');
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
};

export const api = {
  // Public & CMS
  getSettings: () => fetch(`${API_BASE}/public/settings`).then(handleResponse),
  getRates: () => fetch(`${API_BASE}/public/rates`).then(handleResponse),
  getLiveTasks: () => fetch(`${API_BASE}/public/live-tasks`).then(handleResponse),
  scanUrl: (url) => fetch(`${API_BASE}/public/scan-url`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url })
  }).then(handleResponse),

  // Authentication
  registerBuyer: (payload) => fetch(`${API_BASE}/auth/register/buyer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }).then(handleResponse),

  registerFreelancer: (payload) => fetch(`${API_BASE}/auth/register/freelancer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }).then(handleResponse),

  login: (payload) => fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }).then(handleResponse),

  requestForgotPasswordOtp: (email) => fetch(`${API_BASE}/auth/forgot-password/request-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  }).then(handleResponse),

  resetPasswordWithOtp: (payload) => fetch(`${API_BASE}/auth/forgot-password/reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }).then(handleResponse),

  getMe: () => fetch(`${API_BASE}/auth/me`, {
    headers: getAuthHeaders()
  }).then(handleResponse),

  updateProfile: (payload) => fetch(`${API_BASE}/auth/profile`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  }).then(handleResponse),

  // Buyer Operations
  getBuyerRates: () => fetch(`${API_BASE}/buyer/rates`).then(handleResponse),
  getPaymentMethods: () => fetch(`${API_BASE}/buyer/payment-methods`).then(handleResponse),
  createOrder: (payload) => fetch(`${API_BASE}/buyer/orders`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  }).then(handleResponse),

  submitPayment: (payload) => fetch(`${API_BASE}/buyer/payments`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  }).then(handleResponse),

  getMyOrders: (status = 'all') => fetch(`${API_BASE}/buyer/orders?status=${status}`, {
    headers: getAuthHeaders()
  }).then(handleResponse),

  getMyPayments: () => fetch(`${API_BASE}/buyer/payments`, {
    headers: getAuthHeaders()
  }).then(handleResponse),

  getBuyerProofs: () => fetch(`${API_BASE}/buyer/proofs`, {
    headers: getAuthHeaders()
  }).then(handleResponse),

  verifyBuyerProof: (proofId, payload) => fetch(`${API_BASE}/buyer/proofs/${proofId}/verify`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  }).then(handleResponse),

  // Freelancer Operations
  getAvailableJobs: (platform = 'all') => fetch(`${API_BASE}/freelancer/jobs?platform=${platform}`, {
    headers: getAuthHeaders()
  }).then(handleResponse),

  claimJob: (taskId) => fetch(`${API_BASE}/freelancer/jobs/claim`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ task_id: taskId })
  }).then(handleResponse),

  submitProof: (payload) => fetch(`${API_BASE}/freelancer/jobs/submit-proof`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  }).then(handleResponse),

  appealRejectedProof: (payload) => fetch(`${API_BASE}/freelancer/jobs/appeal`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  }).then(handleResponse),

  getNotifications: () => fetch(`${API_BASE}/auth/notifications`, {
    headers: getAuthHeaders()
  }).then(handleResponse),

  markNotificationRead: (id) => fetch(`${API_BASE}/auth/notifications/${id}/read`, {
    method: 'PUT',
    headers: getAuthHeaders()
  }).then(handleResponse),

  markAllNotificationsRead: () => fetch(`${API_BASE}/auth/notifications/read-all`, {
    method: 'PUT',
    headers: getAuthHeaders()
  }).then(handleResponse),

  postPromotionTask: (payload) => fetch(`${API_BASE}/freelancer/tasks/post-promo`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  }).then(handleResponse),

  getMyTasks: () => fetch(`${API_BASE}/freelancer/my-tasks`, {
    headers: getAuthHeaders()
  }).then(handleResponse),

  getEarningsSummary: (period = 'all') => fetch(`${API_BASE}/freelancer/earnings-summary?period=${period}`, {
    headers: getAuthHeaders()
  }).then(handleResponse),

  // Multi-Balance Wallet & Withdrawals
  getWalletSummary: () => fetch(`${API_BASE}/wallet/summary`, {
    headers: getAuthHeaders()
  }).then(handleResponse),

  requestWithdrawal: (payload) => fetch(`${API_BASE}/wallet/withdraw`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  }).then(handleResponse),

  // Admin Dashboard Operations (100% English UI)
  getAdminOverview: () => fetch(`${API_BASE}/admin/overview`, {
    headers: getAuthHeaders()
  }).then(handleResponse),

  getAllUsers: (role = 'all', status = 'all') => fetch(`${API_BASE}/admin/users?role=${role}&status=${status}`, {
    headers: getAuthHeaders()
  }).then(handleResponse),

  updateUserStatus: (userId, status) => fetch(`${API_BASE}/admin/users/${userId}/status`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ status })
  }).then(handleResponse),

  getAllPayments: () => fetch(`${API_BASE}/admin/payments`, {
    headers: getAuthHeaders()
  }).then(handleResponse),

  verifyPayment: (paymentId, payload) => fetch(`${API_BASE}/admin/payments/${paymentId}/verify`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  }).then(handleResponse),

  getAllProofs: () => fetch(`${API_BASE}/admin/proofs`, {
    headers: getAuthHeaders()
  }).then(handleResponse),

  verifyProof: (proofId, payload) => fetch(`${API_BASE}/admin/proofs/${proofId}/verify`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  }).then(handleResponse),

  getAllWithdrawals: () => fetch(`${API_BASE}/admin/withdrawals`, {
    headers: getAuthHeaders()
  }).then(handleResponse),

  processWithdrawal: (withdrawalId, payload) => fetch(`${API_BASE}/admin/withdrawals/${withdrawalId}/process`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  }).then(handleResponse),

  updateRate: (rateId, payload) => fetch(`${API_BASE}/admin/rates/${rateId}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  }).then(handleResponse),

  updatePaymentMethod: (code, payload) => fetch(`${API_BASE}/admin/payment-methods/${code}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  }).then(handleResponse),

  getRankTiers: () => fetch(`${API_BASE}/admin/ranks`, {
    headers: getAuthHeaders()
  }).then(handleResponse),

  createRankTier: (payload) => fetch(`${API_BASE}/admin/ranks`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  }).then(handleResponse),

  updateRankTier: (level, payload) => fetch(`${API_BASE}/admin/ranks/${level}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  }).then(handleResponse),

  updateUserRank: (userId, payload) => fetch(`${API_BASE}/admin/users/${userId}/rank`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  }).then(handleResponse),

  adjustUserBalance: (userId, payload) => fetch(`${API_BASE}/admin/users/${userId}/balance`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  }).then(handleResponse),

  getAdminMonitoring: () => fetch(`${API_BASE}/admin/monitoring`, {
    headers: getAuthHeaders()
  }).then(handleResponse),

  moderateAdminTask: (taskId, payload) => fetch(`${API_BASE}/admin/tasks/${taskId}/moderate`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  }).then(handleResponse),

  getAdminLeaderboard: (period = 'all') => fetch(`${API_BASE}/admin/leaderboard?period=${period}`, {
    headers: getAuthHeaders()
  }).then(handleResponse),

  toggleLeaderboardExclusion: (userId, excluded) => fetch(`${API_BASE}/admin/leaderboard/${userId}/exclude`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ excluded })
  }).then(handleResponse),

  getFinancialAudit: () => fetch(`${API_BASE}/admin/financial-audit`, {
    headers: getAuthHeaders()
  }).then(handleResponse),

  getCmsSettings: () => fetch(`${API_BASE}/admin/settings`, {
    headers: getAuthHeaders()
  }).then(handleResponse),

  updateCmsSettings: (payload) => fetch(`${API_BASE}/admin/settings`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  }).then(handleResponse),

  getAuditLogs: () => fetch(`${API_BASE}/admin/audit-logs`, {
    headers: getAuthHeaders()
  }).then(handleResponse),

  getReconciliationReport: () => fetch(`${API_BASE}/admin/reconciliation`, {
    headers: getAuthHeaders()
  }).then(handleResponse),

  getExportUrl: (type) => `${API_BASE}/admin/export/${type}`,

  // Storage Upload (Backblaze B2 + WebP Optimization)
  uploadImage: async (file, folder = 'proofs') => {
    const token = localStorage.getItem('microjob_token');
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    const response = await fetch(`${API_BASE}/storage/upload`, {
      method: 'POST',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: formData
    });

    return handleResponse(response);
  },

  // Support
  getTickets: () => fetch(`${API_BASE}/support/tickets`, {
    headers: getAuthHeaders()
  }).then(handleResponse),

  createTicket: (payload) => fetch(`${API_BASE}/support/tickets`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  }).then(handleResponse),

  getTicketMessages: (ticketId) => fetch(`${API_BASE}/support/tickets/${ticketId}/messages`, {
    headers: getAuthHeaders()
  }).then(handleResponse),

  sendTicketMessage: (ticketId, payload) => fetch(`${API_BASE}/support/tickets/${ticketId}/messages`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  }).then(handleResponse)
};
