// ==============================================================================
// Authentication Page: Sign In
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Supports Buyer, Freelancer, and Admin (with mandatory 2FA TOTP verification)
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useNotification } from '../context/NotificationContext.jsx';
import { api } from '../services/api.js';
import { Navbar } from '../components/common/Navbar.jsx';
import { Footer } from '../components/common/Footer.jsx';
import { Briefcase, Lock, Mail, ShieldCheck, ArrowRight, KeyRound, Eye, EyeOff, X, Clock } from 'lucide-react';

export const LoginPage = () => {
  const { login } = useAuth();
  const { t } = useLanguage();
  const { showToast, showAlertModal } = useNotification();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [require2FA, setRequire2FA] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  // Buyer Forgot Password Modal State
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotStep, setForgotStep] = useState('email');
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [forgotSubmitting, setForgotSubmitting] = useState(false);
  const [otpExpiresIn, setOtpExpiresIn] = useState(0);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [forgotAttempted, setForgotAttempted] = useState(false);

  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const timer = setInterval(() => {
      setLockoutSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [lockoutSeconds]);

  useEffect(() => {
    if (otpExpiresIn <= 0) return;
    const timer = setInterval(() => {
      setOtpExpiresIn((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [otpExpiresIn]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const openForgotModal = () => {
    setForgotStep('email');
    setForgotEmail(identifier.includes('@') ? identifier.trim() : '');
    setForgotOtp('');
    setNewPassword('');
    setConfirmPassword('');
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setOtpExpiresIn(0);
    setResendCooldown(0);
    setForgotAttempted(false);
    setShowForgotModal(true);
  };

  const handleRequestOtp = async (e) => {
    if (e) e.preventDefault();
    setForgotAttempted(true);
    const cleanEmail = forgotEmail.trim().toLowerCase();
    if (!cleanEmail) {
      showToast('Please enter your registered buyer email address.', 'warning');
      return;
    }

    setForgotSubmitting(true);
    try {
      const res = await api.requestForgotPasswordOtp(cleanEmail);
      setOtpExpiresIn(res.expires_in_seconds || 120);
      setResendCooldown(res.resend_cooldown_seconds || 60);
      setForgotStep('reset');
      setForgotAttempted(false);
      showToast(res.message || 'OTP sent to your email.', 'success');
    } catch (err) {
      if (err?.retry_after_seconds) {
        setResendCooldown(err.retry_after_seconds);
      }
      showAlertModal({
        title: 'OTP Request Failed',
        message: err.message || 'Unable to send verification code.',
        type: 'danger'
      });
    } finally {
      setForgotSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setForgotAttempted(true);
    const cleanEmail = forgotEmail.trim().toLowerCase();
    const cleanOtp = forgotOtp.trim();

    if (!cleanEmail || !cleanOtp || !newPassword || !confirmPassword) {
      showToast('Please fill in all required fields.', 'warning');
      return;
    }
    if (newPassword.length < 6) {
      showToast('New password must be at least 6 characters long.', 'warning');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('Passwords do not match.', 'warning');
      return;
    }

    setForgotSubmitting(true);
    try {
      const res = await api.resetPasswordWithOtp({
        email: cleanEmail,
        otp_code: cleanOtp,
        new_password: newPassword
      });
      setLockoutSeconds(0);
      setShowForgotModal(false);
      showToast(res.message || 'Password reset successful! Please sign in.', 'success');
    } catch (err) {
      if (err?.expired) {
        setOtpExpiresIn(0);
      }
      showAlertModal({
        title: 'Reset Failed',
        message: err.message || 'Unable to reset password. Please check your OTP.',
        type: 'danger'
      });
    } finally {
      setForgotSubmitting(false);
    }
  };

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
      const res = await login(identifier, password, twoFactorCode, rememberMe);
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
      if (err?.locked || err?.retry_after_seconds) {
        setLockoutSeconds(err.retry_after_seconds || 300);
      }
      showAlertModal({
        title: err?.locked ? 'Account Temporarily Locked' : 'Sign In Failed',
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

            {/* Remember Me Checkbox (1-Day Session) & Buyer Forgot Password */}
            <div className="flex items-center justify-between gap-2">
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-gray-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 dark:border-gray-700 text-teal-700 focus:ring-teal-600"
                />
                <span>Remember Me (1 day)</span>
              </label>
              <button
                type="button"
                onClick={openForgotModal}
                className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline focus:outline-none"
              >
                Forgot Password?
              </button>
            </div>

            {lockoutSeconds > 0 && (
              <div className="p-3 rounded border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 flex items-center gap-2.5 text-xs text-rose-700 dark:text-rose-300">
                <Clock className="w-4 h-4 shrink-0" />
                <span>
                  Too many failed attempts. Please wait <strong>{formatTimer(lockoutSeconds)}</strong> before trying again.
                </span>
              </div>
            )}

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
              disabled={isSubmitting || lockoutSeconds > 0}
              className="w-full py-3 rounded text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-60"
            >
              <span>
                {lockoutSeconds > 0
                  ? `Locked (${formatTimer(lockoutSeconds)})`
                  : isSubmitting
                    ? 'Authenticating...'
                    : require2FA
                      ? 'Verify 2FA Code'
                      : 'Sign In'}
              </span>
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

      {/* Buyer Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70">
          <div className="w-full max-w-md rounded-lg border border-slate-200 dark:border-gray-800 bg-white dark:bg-[#0d1117] shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-gray-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Buyer Password Recovery
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                aria-label="Close modal"
                className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {forgotStep === 'email' ? (
              <form onSubmit={handleRequestOtp} noValidate className="p-5 space-y-4">
                <p className="text-xs text-slate-600 dark:text-gray-400 leading-relaxed">
                  Enter your registered Buyer email address. We will verify your account and send a 6-digit OTP valid for 2 minutes.
                </p>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1.5">
                    Buyer Email Address <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="buyer@example.com"
                      className={`w-full pl-9 pr-3 py-2.5 rounded bg-slate-50 dark:bg-gray-900 border text-sm text-slate-900 dark:text-white focus:outline-none ${
                        forgotAttempted && !forgotEmail.trim()
                          ? 'border-rose-500 focus:border-rose-500'
                          : 'border-slate-300 dark:border-gray-700 focus:border-teal-700'
                      }`}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    className="px-4 py-2 rounded text-xs font-semibold border border-slate-300 dark:border-gray-700 text-slate-700 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-gray-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={forgotSubmitting}
                    className="px-4 py-2 rounded text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60"
                  >
                    {forgotSubmitting ? 'Sending OTP...' : 'Send 6-Digit OTP'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} noValidate className="p-5 space-y-4">
                <div className="p-3 rounded border border-slate-200 dark:border-gray-800 bg-slate-50 dark:bg-gray-900 flex items-center justify-between text-xs">
                  <span className="text-slate-600 dark:text-gray-300 truncate max-w-[210px]">
                    Email: <strong>{forgotEmail}</strong>
                  </span>
                  <span className={`font-bold flex items-center gap-1 ${otpExpiresIn > 0 ? 'text-teal-700 dark:text-teal-400' : 'text-rose-600 dark:text-rose-400'}`}>
                    <Clock className="w-3.5 h-3.5" />
                    {otpExpiresIn > 0 ? `Expires ${formatTimer(otpExpiresIn)}` : 'OTP Expired'}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1.5">
                    6-Digit OTP Code <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={forgotOtp}
                    onChange={(e) => setForgotOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Enter 6-digit code"
                    className={`w-full px-3 py-2.5 rounded bg-slate-50 dark:bg-gray-900 border text-center tracking-widest text-base font-bold text-slate-900 dark:text-white focus:outline-none ${
                      forgotAttempted && !forgotOtp.trim()
                        ? 'border-rose-500 focus:border-rose-500'
                        : 'border-slate-300 dark:border-gray-700 focus:border-teal-700'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1.5">
                    New Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className={`w-full pl-9 pr-10 py-2.5 rounded bg-slate-50 dark:bg-gray-900 border text-sm text-slate-900 dark:text-white focus:outline-none ${
                        forgotAttempted && !newPassword
                          ? 'border-rose-500 focus:border-rose-500'
                          : 'border-slate-300 dark:border-gray-700 focus:border-teal-700'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-gray-200 focus:outline-none"
                    >
                      {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1.5">
                    Confirm New Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className={`w-full pl-9 pr-10 py-2.5 rounded bg-slate-50 dark:bg-gray-900 border text-sm text-slate-900 dark:text-white focus:outline-none ${
                        forgotAttempted && !confirmPassword
                          ? 'border-rose-500 focus:border-rose-500'
                          : 'border-slate-300 dark:border-gray-700 focus:border-teal-700'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-gray-200 focus:outline-none"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    disabled={resendCooldown > 0 || forgotSubmitting}
                    onClick={() => handleRequestOtp()}
                    className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline disabled:opacity-50 disabled:no-underline"
                  >
                    {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : 'Resend OTP'}
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setForgotStep('email')}
                      className="px-3 py-2 rounded text-xs font-semibold border border-slate-300 dark:border-gray-700 text-slate-700 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-gray-800"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={forgotSubmitting}
                      className="px-4 py-2 rounded text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60"
                    >
                      {forgotSubmitting ? 'Resetting...' : 'Reset Password'}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginPage;
