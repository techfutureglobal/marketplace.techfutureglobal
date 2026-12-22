// ==============================================================================
// Authentication Page: Sign In
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Supports Buyer, Freelancer, and Admin (with mandatory 2FA TOTP verification)
// ==============================================================================

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useNotification } from '../context/NotificationContext.jsx';
import { Navbar } from '../components/common/Navbar.jsx';
import { Footer } from '../components/common/Footer.jsx';
import { Briefcase, Lock, Mail, ShieldCheck, ArrowRight, KeyRound, Eye, EyeOff } from 'lucide-react';

export const LoginPage = () => {
  const { login } = useAuth();
  const { t } = useLanguage();
  const { showToast, showAlertModal } = useNotification();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [require2FA, setRequire2FA] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!identifier || !password) {
      showToast('Please enter your email/username and password.', 'warning');
      return;
    }

    if (require2FA && !twoFactorCode) {
      showToast('Please enter your 6-digit Authenticator code.', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await login(identifier, password, twoFactorCode);
      if (res.require_2fa) {
        setRequire2FA(true);
        showToast(res.message, 'info');
        return;
      }

      if (res.success) {
        showToast('Signed in successfully! Welcome back.', 'success');
        if (res.user.role === 'admin') navigate('/admin');
        else if (res.user.role === 'buyer') navigate('/buyer');
        else navigate('/freelancer');
      }
    } catch (err) {
      showAlertModal({
        title: 'Sign In Failed',
        message: err.message || 'Unable to sign in. Please verify your credentials.',
        type: 'danger'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-gray-100 transition-colors">
      <Navbar />

      <main className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg p-8 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded bg-teal-700 text-white flex items-center justify-center font-bold text-xl mx-auto shadow-sm">
              <Briefcase className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Sign In to MicroJob BD
            </h2>
            <p className="text-xs text-slate-500 dark:text-gray-400">
              Access your Buyer or Freelancer dashboard
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                Email, Username or Phone
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  disabled={require2FA}
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g. buyer@example.com or 01844288015"
                  className="w-full pl-9 pr-3 py-2.5 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-600 disabled:opacity-60"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  disabled={require2FA}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-10 py-2.5 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-600 disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(prev => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-gray-200 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Admin 2FA Code Input (when required) */}
            {require2FA && (
              <div className="p-4 rounded border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-300">
                  <KeyRound className="w-4 h-4" />
                  <span>Two-Factor Authentication (2FA)</span>
                </div>
                <p className="text-xs text-amber-700 dark:text-amber-400">
                  Enter the 6-digit verification code from your Authenticator app. (Test code: 123456)
                </p>
                <input
                  type="text"
                  maxLength={6}
                  autoFocus
                  required
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value)}
                  placeholder="123456"
                  className="w-full px-3 py-2 rounded bg-white dark:bg-gray-900 border border-amber-400 dark:border-amber-600 text-center tracking-widest text-lg font-bold text-slate-900 dark:text-white focus:outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-60"
            >
              <span>{isSubmitting ? 'Authenticating...' : require2FA ? 'Verify 2FA Code' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-slate-200 dark:border-gray-800 text-center text-xs text-slate-600 dark:text-gray-400 space-y-2">
            <p>
              Don't have an account yet?{' '}
              <Link to="/register" className="font-bold text-teal-700 dark:text-teal-400 hover:underline">
                Create Account (Get ৳100 Bonus)
              </Link>
            </p>
            <p className="text-[11px] text-slate-400 dark:text-gray-500">
              Admin credentials: admin@marketplace.techfutureglobal.com / AdminSecurePass@2026
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default LoginPage;
