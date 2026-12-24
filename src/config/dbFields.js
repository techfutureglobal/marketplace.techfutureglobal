// ==============================================================================
// Centralized Database Schema & Field Mapping File
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// All database table names and column identifiers are mapped here as aliases.
// Hardcoding raw database column strings in components is strictly prohibited.
// ==============================================================================

export const DB_TABLES = {
  USERS: 'users',
  ADMIN_USERS: 'admin_users',
  USER_SECURITY_LOGS: 'user_security_logs',
  BUYER_PROFILES: 'buyer_profiles',
  FREELANCER_PROFILES: 'freelancer_profiles',
  WALLETS: 'wallets',
  WALLET_TRANSACTIONS: 'wallet_transactions',
  BUYER_ORDERS: 'buyer_orders',
  ORDER_PAYMENTS: 'order_payments',
  PROMOTION_TASKS: 'promotion_tasks',
  TASK_ASSIGNMENTS: 'task_assignments',
  TASK_PROOFS: 'task_proofs',
  WITHDRAWALS: 'withdrawals',
  REFUNDS: 'refunds',
  RECONCILIATION_REPORTS: 'reconciliation_reports',
  PLATFORM_RATES: 'platform_rates',
  PAYMENT_METHODS: 'payment_methods',
  WEBSITE_SETTINGS: 'website_settings',
  EMAIL_SETTINGS: 'email_settings',
  SUPPORT_TICKETS: 'support_tickets',
  SUPPORT_MESSAGES: 'support_messages',
  NOTIFICATIONS: 'notifications',
  AUDIT_LOGS: 'audit_logs',
  PASSWORD_RESET_OTPS: 'password_reset_otps',
  FREELANCER_JOB_HISTORY: 'freelancer_job_history'
};

export const FREELANCER_JOB_HISTORY_FIELDS = {
  ID: 'id',
  FREELANCER_ID: 'freelancer_id',
  JOB_ID: 'job_id',
  ASSIGNMENT_ID: 'assignment_id',
  STATUS: 'status',
  COMPLETED_AT: 'completed_at',
  CREATED_AT: 'created_at'
};

export const PASSWORD_RESET_OTPS_FIELDS = {
  ID: 'id',
  USER_EMAIL: 'user_email',
  OTP_CODE: 'otp_code',
  EXPIRES_AT: 'expires_at',
  REQUEST_COUNT: 'request_count',
  LAST_SENT_AT: 'last_sent_at',
  CREATED_AT: 'created_at',
  UPDATED_AT: 'updated_at'
};

export const USERS_FIELDS = {
  ID: 'id',
  USERNAME: 'username',
  EMAIL: 'email',
  PHONE: 'phone',
  PASSWORD_HASH: 'password_hash',
  ROLE: 'role', // 'buyer' | 'freelancer' | 'admin'
  STATUS: 'status', // 'active' | 'suspended' | 'flagged'
  REFERRAL_CODE: 'referral_code',
  REFERRED_BY: 'referred_by',
  PAYOUT_METHOD: 'payout_method', // 'bkash' | 'nagad' | 'rocket' | 'upay'
  PAYOUT_ACCOUNT_NUMBER: 'payout_account_number',
  TWO_FACTOR_SECRET: 'two_factor_secret',
  TWO_FACTOR_ENABLED: 'two_factor_enabled',
  EMAIL_VERIFIED: 'email_verified',
  LAST_LOGIN_AT: 'last_login_at',
  LAST_LOGIN_IP: 'last_login_ip',
  CREATED_AT: 'created_at',
  UPDATED_AT: 'updated_at'
};

export const ADMIN_USERS_FIELDS = {
  ID: 'id',
  USER_ID: 'user_id',
  ADMIN_LEVEL: 'admin_level', // 'super_admin' | 'manager' | 'finance_officer' | 'support_agent'
  PERMISSIONS: 'permissions',
  IS_ACTIVE: 'is_active',
  CREATED_AT: 'created_at'
};

export const BUYER_PROFILES_FIELDS = {
  ID: 'id',
  USER_ID: 'user_id',
  COMPANY_NAME: 'company_name',
  TOTAL_SPENT: 'total_spent',
  ORDERS_COUNT: 'orders_count',
  CREATED_AT: 'created_at',
  UPDATED_AT: 'updated_at'
};

export const FREELANCER_PROFILES_FIELDS = {
  ID: 'id',
  USER_ID: 'user_id',
  COMPLETED_TASKS_COUNT: 'completed_tasks_count',
  PENDING_TASKS_COUNT: 'pending_tasks_count',
  TOTAL_EARNED: 'total_earned',
  RATING: 'rating',
  COMPULSORY_CONTRIBUTION_TARGET: 'compulsory_contribution_target',
  COMPULSORY_CONTRIBUTION_PAID: 'compulsory_contribution_paid',
  CREATED_AT: 'created_at',
  UPDATED_AT: 'updated_at'
};

export const WALLETS_FIELDS = {
  ID: 'id',
  USER_ID: 'user_id',
  PROMOTION_BALANCE: 'promotion_balance',
  PENDING_BALANCE: 'pending_balance',
  AVAILABLE_BALANCE: 'available_balance',
  WITHDRAWABLE_BALANCE: 'withdrawable_balance',
  CURRENCY: 'currency',
  CREATED_AT: 'created_at',
  UPDATED_AT: 'updated_at'
};

export const WALLET_TRANSACTIONS_FIELDS = {
  ID: 'id',
  WALLET_ID: 'wallet_id',
  USER_ID: 'user_id',
  TRANSACTION_TYPE: 'transaction_type', // 'credit' | 'debit' | 'reversal'
  BALANCE_TYPE: 'balance_type', // 'promotion' | 'pending' | 'available' | 'withdrawable'
  AMOUNT: 'amount',
  FEE: 'fee',
  BALANCE_BEFORE: 'balance_before',
  BALANCE_AFTER: 'balance_after',
  REFERENCE_TYPE: 'reference_type', // 'registration_bonus' | 'task_claim' | 'task_reward' | etc.
  REFERENCE_ID: 'reference_id',
  IDEMPOTENCY_KEY: 'idempotency_key',
  DESCRIPTION: 'description',
  CREATED_AT: 'created_at'
};

export const BUYER_ORDERS_FIELDS = {
  ID: 'id',
  ORDER_CODE: 'order_code',
  BUYER_ID: 'buyer_id',
  PLATFORM: 'platform', // 'facebook' | 'youtube' | 'tiktok' | 'whatsapp' | 'other'
  TASK_TYPE: 'task_type',
  TARGET_LINK: 'target_link',
  QUANTITY: 'quantity',
  UNIT_PRICE: 'unit_price',
  TOTAL_AMOUNT: 'total_amount',
  COMPLETED_QUANTITY: 'completed_quantity',
  REMAINING_QUANTITY: 'remaining_quantity',
  STATUS: 'status', // 'pending_payment' | 'active' | 'paused' | 'completed' | 'cancelled'
  NOTES: 'notes',
  CREATED_AT: 'created_at',
  UPDATED_AT: 'updated_at'
};

export const ORDER_PAYMENTS_FIELDS = {
  ID: 'id',
  ORDER_ID: 'order_id',
  BUYER_ID: 'buyer_id',
  PAYMENT_METHOD: 'payment_method',
  SENDER_NUMBER: 'sender_number',
  TRANSACTION_ID: 'transaction_id',
  AMOUNT: 'amount',
  STATUS: 'status', // 'pending' | 'approved' | 'rejected'
  IDEMPOTENCY_KEY: 'idempotency_key',
  ADMIN_NOTES: 'admin_notes',
  VERIFIED_BY: 'verified_by',
  VERIFIED_AT: 'verified_at',
  CREATED_AT: 'created_at'
};

export const PROMOTION_TASKS_FIELDS = {
  ID: 'id',
  TASK_CODE: 'task_code',
  ORDER_ID: 'order_id',
  CREATOR_ID: 'creator_id',
  CREATOR_TYPE: 'creator_type', // 'buyer' | 'freelancer_promo'
  PLATFORM: 'platform',
  TASK_TYPE: 'task_type',
  TITLE: 'title',
  TARGET_LINK: 'target_link',
  REWARD_PER_TASK: 'reward_per_task',
  TOTAL_QUANTITY: 'total_quantity',
  CLAIMED_QUANTITY: 'claimed_quantity',
  COMPLETED_QUANTITY: 'completed_quantity',
  PROOF_TYPE: 'proof_type', // 'screenshot' | 'text' | 'both'
  PROOF_INSTRUCTIONS: 'proof_instructions',
  DEADLINE: 'deadline',
  STATUS: 'status', // 'pending_approval' | 'active' | 'paused' | 'expired' | 'completed' | 'cancelled'
  CREATED_AT: 'created_at',
  UPDATED_AT: 'updated_at'
};

export const TASK_ASSIGNMENTS_FIELDS = {
  ID: 'id',
  TASK_ID: 'task_id',
  FREELANCER_ID: 'freelancer_id',
  STATUS: 'status', // 'claimed' | 'submitted' | 'approved' | 'rejected' | 'expired'
  CLAIMED_AT: 'claimed_at',
  EXPIRES_AT: 'expires_at',
  CREATED_AT: 'created_at'
};

export const TASK_PROOFS_FIELDS = {
  ID: 'id',
  ASSIGNMENT_ID: 'assignment_id',
  TASK_ID: 'task_id',
  FREELANCER_ID: 'freelancer_id',
  PROOF_TEXT: 'proof_text',
  PROOF_SCREENSHOT_URL: 'proof_screenshot_url',
  STATUS: 'status', // 'pending' | 'approved' | 'rejected'
  ADMIN_FEEDBACK: 'admin_feedback',
  REVIEWED_BY: 'reviewed_by',
  REVIEWED_AT: 'reviewed_at',
  CREATED_AT: 'created_at'
};

export const WITHDRAWALS_FIELDS = {
  ID: 'id',
  WITHDRAWAL_CODE: 'withdrawal_code',
  USER_ID: 'user_id',
  WALLET_ID: 'wallet_id',
  PAYMENT_METHOD: 'payment_method',
  ACCOUNT_NUMBER: 'account_number',
  REQUESTED_AMOUNT: 'requested_amount',
  CONTRIBUTION_PERCENT: 'contribution_percent',
  CONTRIBUTION_AMOUNT: 'contribution_amount',
  NET_PAYOUT: 'net_payout',
  STATUS: 'status', // 'pending' | 'approved' | 'rejected' | 'processing'
  TRANSACTION_REF: 'transaction_ref',
  IDEMPOTENCY_KEY: 'idempotency_key',
  ADMIN_NOTES: 'admin_notes',
  PROCESSED_BY: 'processed_by',
  PROCESSED_AT: 'processed_at',
  CREATED_AT: 'created_at'
};

export const PLATFORM_RATES_FIELDS = {
  ID: 'id',
  PLATFORM: 'platform',
  TASK_TYPE: 'task_type',
  BUYER_UNIT_PRICE: 'buyer_unit_price',
  FREELANCER_REWARD: 'freelancer_reward',
  MIN_QUANTITY: 'min_quantity',
  MAX_QUANTITY: 'max_quantity',
  IS_ACTIVE: 'is_active',
  CREATED_AT: 'created_at',
  UPDATED_AT: 'updated_at'
};

export const PAYMENT_METHODS_FIELDS = {
  ID: 'id',
  CODE: 'code',
  NAME: 'name',
  ACCOUNT_TYPE: 'account_type',
  ACCOUNT_NUMBER: 'account_number',
  INSTRUCTIONS: 'instructions',
  IS_ACTIVE: 'is_active',
  CREATED_AT: 'created_at',
  UPDATED_AT: 'updated_at'
};

export const WEBSITE_SETTINGS_FIELDS = {
  ID: 'id',
  SETTING_KEY: 'setting_key',
  SETTING_VALUE: 'setting_value',
  DESCRIPTION: 'description',
  UPDATED_AT: 'updated_at'
};

export const SUPPORT_TICKETS_FIELDS = {
  ID: 'id',
  TICKET_CODE: 'ticket_code',
  USER_ID: 'user_id',
  USER_ROLE: 'user_role',
  SUBJECT: 'subject',
  CATEGORY: 'category',
  PRIORITY: 'priority',
  STATUS: 'status',
  CREATED_AT: 'created_at',
  UPDATED_AT: 'updated_at'
};

export const NOTIFICATIONS_FIELDS = {
  ID: 'id',
  USER_ID: 'user_id',
  TITLE: 'title',
  MESSAGE: 'message',
  LINK: 'link',
  IS_READ: 'is_read',
  TYPE: 'type',
  CREATED_AT: 'created_at'
};
