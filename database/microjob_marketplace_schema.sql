-- ==============================================================================
-- MICRO JOB MARKETPLACE PLATFORM - PRODUCTION POSTGRESQL / SUPABASE SCHEMA
-- Generated for marketplace.techfutureglobal.com
-- Author: Senior Enterprise Software Architect
-- Compatible with PostgreSQL 14+, Supabase, and Enterprise Cloud RDBMS
-- ==============================================================================

-- Enable UUID extension if not already available
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ------------------------------------------------------------------------------
-- 1. USERS & CORE AUTHENTICATION
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('buyer', 'freelancer', 'admin')),
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'flagged')),
    referral_code VARCHAR(30) UNIQUE NOT NULL,
    referred_by UUID REFERENCES users(id) ON DELETE SET NULL,
    payout_method VARCHAR(20) CHECK (payout_method IN ('bkash', 'nagad', 'rocket', 'upay')),
    payout_account_number VARCHAR(30),
    two_factor_secret VARCHAR(100),
    two_factor_enabled BOOLEAN DEFAULT FALSE,
    email_verified BOOLEAN DEFAULT FALSE,
    last_login_at TIMESTAMPTZ,
    last_login_ip VARCHAR(45),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);
CREATE INDEX IF NOT EXISTS idx_users_referral_code ON users(referral_code);

-- ------------------------------------------------------------------------------
-- 2. ADMIN USERS & ROLES
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS admin_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    admin_level VARCHAR(30) NOT NULL DEFAULT 'manager' CHECK (admin_level IN ('super_admin', 'manager', 'finance_officer', 'support_agent')),
    permissions JSONB DEFAULT '{"manage_users": true, "verify_payments": true, "verify_proofs": true, "manage_rates": true, "manage_cms": true, "view_reports": true}'::jsonb,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 3. USER SECURITY AUDIT LOGS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS user_security_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    ip_address VARCHAR(45) NOT NULL,
    user_agent TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'success' CHECK (status IN ('success', 'flagged', 'blocked')),
    details JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_security_logs_user_id ON user_security_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_security_logs_created_at ON user_security_logs(created_at DESC);

-- ------------------------------------------------------------------------------
-- 4. BUYER PROFILES
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS buyer_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    company_name VARCHAR(100),
    total_spent NUMERIC(12, 2) DEFAULT 0.00 CHECK (total_spent >= 0),
    orders_count INT DEFAULT 0 CHECK (orders_count >= 0),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 5. FREELANCER PROFILES
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS freelancer_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    completed_tasks_count INT DEFAULT 0 CHECK (completed_tasks_count >= 0),
    pending_tasks_count INT DEFAULT 0 CHECK (pending_tasks_count >= 0),
    total_earned NUMERIC(12, 2) DEFAULT 0.00 CHECK (total_earned >= 0),
    rating NUMERIC(3, 2) DEFAULT 5.00 CHECK (rating >= 0 AND rating <= 5),
    compulsory_contribution_target NUMERIC(12, 2) DEFAULT 500.00 CHECK (compulsory_contribution_target >= 0),
    compulsory_contribution_paid NUMERIC(12, 2) DEFAULT 0.00 CHECK (compulsory_contribution_paid >= 0),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 6. MULTI-BALANCE WALLETS (4 SEPARATE BALANCES)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS wallets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    promotion_balance NUMERIC(12, 2) DEFAULT 0.00 CHECK (promotion_balance >= 0),
    pending_balance NUMERIC(12, 2) DEFAULT 0.00 CHECK (pending_balance >= 0),
    available_balance NUMERIC(12, 2) DEFAULT 0.00 CHECK (available_balance >= 0),
    withdrawable_balance NUMERIC(12, 2) DEFAULT 0.00 CHECK (withdrawable_balance >= 0),
    currency VARCHAR(10) DEFAULT 'BDT',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_wallets_user_id ON wallets(user_id);

-- ------------------------------------------------------------------------------
-- 7. IMMUTABLE WALLET TRANSACTIONS LEDGER
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS wallet_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_id UUID NOT NULL REFERENCES wallets(id) ON DELETE RESTRICT,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    transaction_type VARCHAR(20) NOT NULL CHECK (transaction_type IN ('credit', 'debit', 'reversal')),
    balance_type VARCHAR(20) NOT NULL CHECK (balance_type IN ('promotion', 'pending', 'available', 'withdrawable')),
    amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    fee NUMERIC(12, 2) DEFAULT 0.00 CHECK (fee >= 0),
    balance_before NUMERIC(12, 2) NOT NULL,
    balance_after NUMERIC(12, 2) NOT NULL,
    reference_type VARCHAR(50) NOT NULL CHECK (reference_type IN (
        'registration_bonus', 
        'task_claim', 
        'task_reward', 
        'order_payment', 
        'withdrawal', 
        'promotion_boost', 
        'admin_adjustment', 
        'withdrawal_contribution', 
        'reversal'
    )),
    reference_id VARCHAR(100),
    idempotency_key VARCHAR(100) UNIQUE NOT NULL,
    description TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_wallet_tx_user ON wallet_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_wallet_tx_wallet ON wallet_transactions(wallet_id);
CREATE INDEX IF NOT EXISTS idx_wallet_tx_idempotency ON wallet_transactions(idempotency_key);
CREATE INDEX IF NOT EXISTS idx_wallet_tx_created ON wallet_transactions(created_at DESC);

-- ------------------------------------------------------------------------------
-- 8. BUYER ORDERS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS buyer_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_code VARCHAR(30) UNIQUE NOT NULL,
    buyer_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    platform VARCHAR(50) NOT NULL CHECK (platform IN ('facebook', 'youtube', 'tiktok', 'whatsapp', 'other')),
    task_type VARCHAR(50) NOT NULL,
    target_link TEXT NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(12, 2) NOT NULL CHECK (unit_price > 0),
    total_amount NUMERIC(12, 2) NOT NULL CHECK (total_amount > 0),
    completed_quantity INT DEFAULT 0 CHECK (completed_quantity >= 0),
    remaining_quantity INT NOT NULL CHECK (remaining_quantity >= 0),
    status VARCHAR(30) NOT NULL DEFAULT 'pending_payment' CHECK (status IN ('pending_payment', 'active', 'paused', 'completed', 'cancelled')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_buyer ON buyer_orders(buyer_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON buyer_orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON buyer_orders(created_at DESC);

-- ------------------------------------------------------------------------------
-- 9. ORDER PAYMENTS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS order_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES buyer_orders(id) ON DELETE CASCADE,
    buyer_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    payment_method VARCHAR(30) NOT NULL CHECK (payment_method IN ('bkash', 'nagad', 'rocket', 'upay')),
    sender_number VARCHAR(30) NOT NULL,
    transaction_id VARCHAR(100) NOT NULL,
    amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'appealed')),
    idempotency_key VARCHAR(100) UNIQUE NOT NULL,
    admin_notes TEXT,
    verified_by UUID REFERENCES users(id),
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_order ON order_payments(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_buyer ON order_payments(buyer_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON order_payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_trx ON order_payments(transaction_id);

-- ------------------------------------------------------------------------------
-- 10. PROMOTION TASKS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS promotion_tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_code VARCHAR(30) UNIQUE NOT NULL,
    order_id UUID REFERENCES buyer_orders(id) ON DELETE SET NULL,
    creator_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    creator_type VARCHAR(20) NOT NULL CHECK (creator_type IN ('buyer', 'freelancer_promo')),
    platform VARCHAR(50) NOT NULL CHECK (platform IN ('facebook', 'youtube', 'tiktok', 'whatsapp', 'other')),
    task_type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    target_link TEXT NOT NULL,
    reward_per_task NUMERIC(12, 2) NOT NULL CHECK (reward_per_task > 0),
    total_quantity INT NOT NULL CHECK (total_quantity > 0),
    claimed_quantity INT DEFAULT 0 CHECK (claimed_quantity >= 0),
    completed_quantity INT DEFAULT 0 CHECK (completed_quantity >= 0),
    proof_type VARCHAR(20) NOT NULL DEFAULT 'screenshot' CHECK (proof_type IN ('screenshot', 'text', 'both')),
    proof_instructions TEXT NOT NULL,
    deadline TIMESTAMPTZ,
    status VARCHAR(30) NOT NULL DEFAULT 'active' CHECK (status IN ('pending_approval', 'active', 'paused', 'expired', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tasks_status ON promotion_tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_platform ON promotion_tasks(platform);
CREATE INDEX IF NOT EXISTS idx_tasks_creator ON promotion_tasks(creator_id);

-- ------------------------------------------------------------------------------
-- 11. TASK ASSIGNMENTS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS task_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID NOT NULL REFERENCES promotion_tasks(id) ON DELETE CASCADE,
    freelancer_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    status VARCHAR(30) NOT NULL DEFAULT 'claimed' CHECK (status IN ('claimed', 'submitted', 'approved', 'rejected', 'expired')),
    claimed_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (task_id, freelancer_id)
);

CREATE INDEX IF NOT EXISTS idx_assignments_task ON task_assignments(task_id);
CREATE INDEX IF NOT EXISTS idx_assignments_freelancer ON task_assignments(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_assignments_status ON task_assignments(status);

-- ------------------------------------------------------------------------------
-- 12. TASK PROOFS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS task_proofs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assignment_id UUID UNIQUE NOT NULL REFERENCES task_assignments(id) ON DELETE CASCADE,
    task_id UUID NOT NULL REFERENCES promotion_tasks(id) ON DELETE CASCADE,
    freelancer_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    proof_text TEXT,
    proof_screenshot_url TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'appealed')),
    admin_feedback TEXT,
    reviewed_by UUID REFERENCES users(id),
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_proofs_task ON task_proofs(task_id);
CREATE INDEX IF NOT EXISTS idx_proofs_freelancer ON task_proofs(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_proofs_status ON task_proofs(status);

-- ------------------------------------------------------------------------------
-- 13. WITHDRAWALS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS withdrawals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    withdrawal_code VARCHAR(30) UNIQUE NOT NULL,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    wallet_id UUID NOT NULL REFERENCES wallets(id) ON DELETE RESTRICT,
    payment_method VARCHAR(30) NOT NULL CHECK (payment_method IN ('bkash', 'nagad', 'rocket', 'upay')),
    account_number VARCHAR(30) NOT NULL,
    requested_amount NUMERIC(12, 2) NOT NULL CHECK (requested_amount > 0),
    contribution_percent NUMERIC(5, 2) NOT NULL DEFAULT 10.00 CHECK (contribution_percent >= 0),
    contribution_amount NUMERIC(12, 2) NOT NULL CHECK (contribution_amount >= 0),
    net_payout NUMERIC(12, 2) NOT NULL CHECK (net_payout > 0),
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'processing')),
    transaction_ref VARCHAR(100),
    idempotency_key VARCHAR(100) UNIQUE NOT NULL,
    admin_notes TEXT,
    processed_by UUID REFERENCES users(id),
    processed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_withdrawals_user ON withdrawals(user_id);
CREATE INDEX IF NOT EXISTS idx_withdrawals_status ON withdrawals(status);
CREATE INDEX IF NOT EXISTS idx_withdrawals_created ON withdrawals(created_at DESC);

-- ------------------------------------------------------------------------------
-- 14. REFUNDS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS refunds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES buyer_orders(id) ON DELETE RESTRICT,
    buyer_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    reason TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processed', 'declined')),
    processed_by UUID REFERENCES users(id),
    processed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 15. DAILY FINANCIAL RECONCILIATION REPORTS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reconciliation_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_date DATE UNIQUE NOT NULL,
    total_buyer_deposits NUMERIC(12, 2) DEFAULT 0.00,
    total_freelancer_payouts NUMERIC(12, 2) DEFAULT 0.00,
    total_promotion_contributions NUMERIC(12, 2) DEFAULT 0.00,
    total_withdrawable_liability NUMERIC(12, 2) DEFAULT 0.00,
    total_platform_revenue NUMERIC(12, 2) DEFAULT 0.00,
    discrepancy_amount NUMERIC(12, 2) DEFAULT 0.00,
    status VARCHAR(20) NOT NULL DEFAULT 'balanced' CHECK (status IN ('balanced', 'flagged')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 16. PLATFORM RATES MATRIX
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform_rates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    platform VARCHAR(50) NOT NULL,
    task_type VARCHAR(50) NOT NULL,
    buyer_unit_price NUMERIC(12, 2) NOT NULL CHECK (buyer_unit_price > 0),
    freelancer_reward NUMERIC(12, 2) NOT NULL CHECK (freelancer_reward > 0),
    min_quantity INT NOT NULL DEFAULT 10 CHECK (min_quantity > 0),
    max_quantity INT NOT NULL DEFAULT 50000 CHECK (max_quantity >= min_quantity),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (platform, task_type)
);

-- ------------------------------------------------------------------------------
-- 17. PAYMENT METHODS / GATEWAYS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS payment_methods (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(30) UNIQUE NOT NULL,
    name VARCHAR(50) NOT NULL,
    account_type VARCHAR(20) NOT NULL DEFAULT 'personal' CHECK (account_type IN ('personal', 'merchant')),
    account_number VARCHAR(30) NOT NULL,
    instructions TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 18. DYNAMIC WEBSITE SETTINGS (CMS)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS website_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT NOT NULL,
    description TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 19. EMAIL SETTINGS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS email_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider VARCHAR(30) NOT NULL DEFAULT 'resend' CHECK (provider IN ('resend', 'smtp', 'sendgrid', 'postmark')),
    api_key VARCHAR(255),
    smtp_host VARCHAR(150),
    smtp_port INT DEFAULT 587,
    smtp_user VARCHAR(150),
    smtp_pass VARCHAR(255),
    from_email VARCHAR(150) NOT NULL DEFAULT 'noreply@teachfutureglobal.com',
    from_name VARCHAR(100) NOT NULL DEFAULT 'Micro Job Marketplace',
    is_active BOOLEAN DEFAULT TRUE,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 20. SUPPORT TICKETS & MESSAGES
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS support_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_code VARCHAR(30) UNIQUE NOT NULL,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    user_role VARCHAR(20) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL,
    priority VARCHAR(20) NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    status VARCHAR(20) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS support_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id UUID NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    sender_role VARCHAR(20) NOT NULL,
    message TEXT NOT NULL,
    attachment_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 21. REALTIME USER NOTIFICATIONS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    link VARCHAR(255),
    is_read BOOLEAN DEFAULT FALSE,
    type VARCHAR(30) NOT NULL DEFAULT 'system' CHECK (type IN ('order', 'payment', 'task', 'wallet', 'security', 'system')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read);

-- ------------------------------------------------------------------------------
-- 22. SYSTEM AUDIT LOGS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    table_name VARCHAR(100) NOT NULL,
    record_id VARCHAR(100) NOT NULL,
    action VARCHAR(20) NOT NULL,
    changed_by UUID REFERENCES users(id),
    old_values JSONB,
    new_values JSONB,
    ip_address VARCHAR(45),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 23. BUYER PASSWORD RESET OTPS (2-Minute Expiry, Email Preserved After Expiry)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS password_reset_otps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_email VARCHAR(255) UNIQUE NOT NULL,
    otp_code VARCHAR(10),
    expires_at TIMESTAMPTZ,
    request_count INT DEFAULT 1,
    last_sent_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_password_reset_otps_email ON password_reset_otps(user_email);

-- ------------------------------------------------------------------------------
-- 23. ROW LEVEL SECURITY (RLS) POLICIES
-- ------------------------------------------------------------------------------
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE buyer_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE promotion_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_assignments ENABLE ROW LEVEL SECURITY;

-- ==============================================================================
-- 24. FREELANCER JOB HISTORY (Tracks which freelancer completed which job)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS freelancer_job_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  freelancer_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  job_id UUID REFERENCES promotion_tasks(id) ON DELETE CASCADE NOT NULL,
  assignment_id UUID REFERENCES task_assignments(id) ON DELETE SET NULL,
  status VARCHAR(50) DEFAULT 'submitted',
  completed_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(freelancer_id, job_id)
);

CREATE INDEX IF NOT EXISTS idx_freelancer_job_history_freelancer ON freelancer_job_history(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_freelancer_job_history_job ON freelancer_job_history(job_id);

GRANT ALL ON TABLE password_reset_otps TO service_role;
GRANT ALL ON TABLE freelancer_job_history TO service_role;

ALTER TABLE task_proofs ENABLE ROW LEVEL SECURITY;
ALTER TABLE withdrawals ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Base Public RLS Policies
CREATE POLICY "Public read platform rates" ON platform_rates FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read payment methods" ON payment_methods FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read active promotion tasks" ON promotion_tasks FOR SELECT USING (status = 'active');

-- Service Role Full Access & Schema Grants
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT SELECT ON platform_rates, payment_methods, promotion_tasks, website_settings TO anon, authenticated;

-- Enable Supabase Realtime for live notifications and transaction tables
ALTER PUBLICATION supabase_realtime ADD TABLE
  notifications,
  wallets,
  wallet_transactions,
  buyer_orders,
  order_payments,
  promotion_tasks,
  task_proofs,
  freelancer_job_history;
