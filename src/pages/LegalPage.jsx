// ==============================================================================
// Legal & Compliance Pages
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Terms of Service, Privacy Policy, Refund Policy, Freelancer & Buyer Agreements.
// ==============================================================================

import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar.jsx';
import { Footer } from '../components/common/Footer.jsx';
import { ShieldCheck, FileText, ArrowLeft } from 'lucide-react';
import { PLATFORM_CONFIG } from '../config/dbConfig.js';

export const LegalPage = () => {
  const location = useLocation();
  const path = location.pathname.replace(/^\//, '') || 'terms';

  let title = 'Terms & Conditions';
  let subtitle = 'Platform usage policies, compliance and service terms';

  if (path === 'privacy') {
    title = 'Privacy Policy & Data Security';
    subtitle = 'How we handle, secure, and safeguard user information under GDPR standards';
  } else if (path === 'refund-policy') {
    title = 'Refund & Cancellation Policy';
    subtitle = 'Official policy regarding digital service execution and non-refundable deposits';
  } else if (path === 'freelancer-agreement') {
    title = 'Freelancer Service Agreement';
    subtitle = 'Rules for micro task completion, proof guidelines, and mobile cashout thresholds';
  } else if (path === 'buyer-agreement') {
    title = 'Buyer Campaign Agreement';
    subtitle = 'Guidelines for campaign submissions, rate calculations, and proof approvals';
  } else if (path === 'cookie-policy') {
    title = 'Cookie Policy';
    subtitle = 'Information on session storage, cookies, and local data persistence';
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-gray-100 transition-colors">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
        </Link>

        <div className="pb-6 border-b border-slate-200 dark:border-gray-800 space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>Official Legal Documentation</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {title}
          </h1>
          <p className="text-sm text-slate-600 dark:text-gray-400">
            {subtitle} • Effective Date: November 19, 2026
          </p>
        </div>

        {/* Content Body */}
        <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg p-6 sm:p-10 shadow-sm prose dark:prose-invert max-w-none space-y-6 text-sm text-slate-700 dark:text-gray-300 leading-relaxed">
          {path === 'terms' && (
            <>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">1. Acceptance of Terms</h3>
              <p>
                By creating an account, accessing, or using MicroJob BD (marketplace.techfutureglobal.com), you acknowledge and agree to comply with all rules and statutory regulations of the People's Republic of Bangladesh. If you do not accept these terms, you are prohibited from using the platform.
              </p>

              <h3 className="text-base font-bold text-slate-900 dark:text-white">2. Dual Account Architecture</h3>
              <p>
                Users may register either as a Buyer or as a Freelancer. Users are strictly prohibited from using fraudulent bots, automated scraping scripts, or duplicate identity profiles. Freelancers receive a non-withdrawable ৳100 Promotion Balance upon signup, intended strictly for posting promotional tasks.
              </p>

              <h3 className="text-base font-bold text-slate-900 dark:text-white">3. Compulsory Promotion Contribution</h3>
              <p>
                To maintain ecosystem liquidity and empower community-driven campaigns, all cashout withdrawals are subject to a 10% compulsory promotion contribution deduction. A total contribution threshold of ৳500 is tracked per freelancer account.
              </p>
            </>
          )}

          {path === 'privacy' && (
            <>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">1. Information We Collect</h3>
              <p>
                We collect your username, email address, mobile phone number, IP address, and mobile banking payout details (bKash/Nagad/Rocket/Upay) strictly for identity verification, transaction verification, and account security.
              </p>

              <h3 className="text-base font-bold text-slate-900 dark:text-white">2. Data Security & GDPR Compliance</h3>
              <p>
                Passwords are encrypted using bcrypt hashing (minimum 10 salt rounds). Admin logins enforce Two-Factor Authentication (2FA). We never sell or share user personal data with third-party advertising brokers.
              </p>

              <h3 className="text-base font-bold text-slate-900 dark:text-white">3. Right to Account Deletion</h3>
              <p>
                Users have the right to request full account closure and personal data purging by opening a support ticket from their account dashboard.
              </p>
            </>
          )}

          {path === 'refund-policy' && (
            <>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">1. Digital Service Non-Refundable Policy</h3>
              <p>
                All Buyer orders for social media engagement, likes, follows, comments, and shares represent irreversible digital labor performed by independent freelancers. Once payment is verified and tasks are claimed on the public marketplace, completed quantities cannot be recalled or refunded.
              </p>

              <h3 className="text-base font-bold text-slate-900 dark:text-white">2. Uncompleted Campaign Exceptions</h3>
              <p>
                If a campaign cannot be completed due to target link invalidity, URL removal, or platform suspension, the remaining unallocated balance may be refunded to the buyer wallet upon administrative review.
              </p>
            </>
          )}

          {path === 'freelancer-agreement' && (
            <>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">1. Task Completion & Proof Verification</h3>
              <p>
                Freelancers agree to perform genuine social actions (Like, Follow, Subscribe, Comment) using their personal active profiles. Submitting edited, falsified, or recycled screenshots will result in immediate task rejection and permanent account suspension.
              </p>

              <h3 className="text-base font-bold text-slate-900 dark:text-white">2. Concurrency & Slot Expiration</h3>
              <p>
                Claimed task slots must have valid proof submitted within 2 hours. Unsubmitted slots expire automatically and are returned to the marketplace.
              </p>
            </>
          )}

          {path === 'buyer-agreement' && (
            <>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">1. Permitted Campaigns</h3>
              <p>
                Buyers may only promote lawful public content. Submissions promoting hate speech, gambling, illegal activities, or explicit content are strictly prohibited and will be rejected without refund.
              </p>
            </>
          )}

          {path === 'cookie-policy' && (
            <>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">1. Storage & Local State</h3>
              <p>
                We use secure localStorage and session tokens to preserve authentication sessions, theme mode (dark/light), and language preferences (EN/BN).
              </p>
            </>
          )}

          <div className="pt-6 border-t border-slate-200 dark:border-gray-800 text-xs text-slate-500">
            For questions or dispute resolutions, contact our compliance team at{' '}
            <a href={`mailto:${PLATFORM_CONFIG.SUPPORT_EMAIL}`} className="text-teal-700 dark:text-teal-400 underline font-semibold">
              {PLATFORM_CONFIG.SUPPORT_EMAIL}
            </a>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default LegalPage;
