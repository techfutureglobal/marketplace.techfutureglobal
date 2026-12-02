-- ==============================================================================
-- INITIAL SEED DATA FOR MICRO JOB MARKETPLACE
-- Project: marketplace.techfutureglobal.com
-- ==============================================================================

-- 1. Default Payment Gateways
INSERT INTO payment_methods (code, name, account_type, account_number, instructions, is_active)
VALUES 
('bkash', 'bKash Personal', 'personal', '01844288015', 'Send Money to our personal bKash number. Keep the Transaction ID (TrxID) and Sender Mobile Number handy for submission.', true),
('nagad', 'Nagad Personal', 'personal', '01844288015', 'Send Money to our Nagad wallet. Note the 8-character Transaction ID and enter your sender number.', true),
('rocket', 'Rocket Personal', 'personal', '01844288015-8', 'Send Money with 12-digit account number including check digit.', true),
('upay', 'Upay Personal', 'personal', '01844288015', 'Send Money using the Upay app or USSD *268#.', true)
ON CONFLICT (code) DO NOTHING;

-- 2. Standard Platform Rates Matrix (Buyer Price BDT vs Freelancer Reward BDT)
INSERT INTO platform_rates (platform, task_type, buyer_unit_price, freelancer_reward, min_quantity, max_quantity, is_active)
VALUES
('facebook', 'Page Follow / Like', 1.50, 0.90, 20, 20000, true),
('facebook', 'Post Like & Reaction', 0.80, 0.50, 25, 50000, true),
('facebook', 'Post Share (Public)', 2.50, 1.60, 10, 10000, true),
('facebook', 'Custom Comment (20+ words)', 3.00, 2.00, 10, 5000, true),
('facebook', 'Group Join', 1.80, 1.10, 20, 20000, true),
('youtube', 'Channel Subscribe', 2.20, 1.40, 20, 25000, true),
('youtube', 'Watch 3 Min + Like', 2.80, 1.80, 15, 20000, true),
('youtube', 'Watch 5 Min + Comment', 4.00, 2.70, 10, 10000, true),
('tiktok', 'Profile Follow', 1.20, 0.75, 25, 30000, true),
('tiktok', 'Video Like & Favorite', 0.80, 0.50, 30, 50000, true),
('tiktok', 'Video Share', 1.50, 0.95, 20, 15000, true),
('whatsapp', 'Channel Follow', 1.60, 1.00, 20, 20000, true),
('whatsapp', 'Group Join', 1.90, 1.20, 20, 10000, true),
('other', 'App Install & 5-Star Review', 15.00, 10.00, 5, 2000, true),
('other', 'Google Maps Business Review', 12.00, 8.00, 5, 3000, true),
('other', 'Quick Form / Survey Submission', 6.00, 4.00, 10, 5000, true)
ON CONFLICT (platform, task_type) DO NOTHING;

-- 3. Dynamic Website Settings (CMS)
INSERT INTO website_settings (setting_key, setting_value, description)
VALUES
('site_name', 'MicroJob BD', 'Primary Marketplace Name'),
('site_tagline', 'The Premier Social Promotion & Micro Task Marketplace in Bangladesh', 'Platform Slogan'),
('hero_headline', 'Grow Your Audience & Earn Daily with Real Micro Tasks', 'Hero section main headline'),
('hero_subheadline', 'Connect directly with thousands of verified Bangladeshi freelancers. Boost Facebook, YouTube, TikTok, and WhatsApp engagement seamlessly.', 'Hero section subtext'),
('announcement_notice', 'Welcome to MicroJob BD! Freelancers receive a complimentary ৳100 Promotion Balance upon signup.', 'Global announcement bar notice'),
('freelancer_signup_bonus', '100.00', 'Automatic Promotion Balance credited to new freelancers in BDT'),
('freelancer_compulsory_contribution', '500.00', 'Compulsory promotion contribution tracking threshold in BDT'),
('withdrawal_contribution_percent', '10.00', 'Deduction percent retained for promotion balance during withdrawals'),
('min_withdrawal_amount', '200.00', 'Minimum cashout threshold in BDT'),
('contact_email', 'support@techfutureglobal.com', 'Platform support email'),
('contact_phone', '+880 1844-288015', 'Platform customer support phone'),
('brand_primary_color', '#0f766e', 'Primary solid brand color (Teal 700)'),
('brand_accent_color', '#0284c7', 'Secondary accent color (Sky 600)')
ON CONFLICT (setting_key) DO NOTHING;
