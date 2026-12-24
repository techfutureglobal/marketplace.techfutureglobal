// ==============================================================================
// Authentication & User Management Controller
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// ==============================================================================

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { supabase, teachfutureSupabase } from '../config/db.js';
import { DB_TABLES, USERS_FIELDS, WALLETS_FIELDS, FREELANCER_PROFILES_FIELDS, BUYER_PROFILES_FIELDS, PASSWORD_RESET_OTPS_FIELDS } from '../../src/config/dbFields.js';
import { PLATFORM_CONFIG } from '../../src/config/dbConfig.js';
import { walletStore } from './walletController.js';
import { getFreelancerRankSummary } from '../config/rankEngine.js';
import { sendEmail } from '../config/email.js';
import {
  getUserNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  checkAndEscalateOverdueProofs
} from '../config/notificationHelper.js';
import dotenv from 'dotenv';
dotenv.config();

// iPhone-style login brute-force protection (5 failed attempts -> 5-minute lockout)
const MAX_FAILED_LOGIN_ATTEMPTS = 5;
const LOGIN_LOCKOUT_MS = 5 * 60 * 1000;
const loginAttemptsStore = new Map();

// Buyer Forgot Password OTP configuration (2-minute validity, 60-second resend cooldown)
const OTP_VALIDITY_MS = 2 * 60 * 1000;
const OTP_RESEND_COOLDOWN_MS = 60 * 1000;
const OTP_RATE_WINDOW_MS = 15 * 60 * 1000;
const OTP_MAX_REQUESTS_WINDOW = 5;
const otpMemoryStore = new Map();
const otpExpiryTimers = new Map();

const formatRemainingTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins > 0 && secs > 0) return `${mins} minute(s) ${secs} second(s)`;
  if (mins > 0) return `${mins} minute(s)`;
  return `${secs} second(s)`;
};

const getLockoutState = (key) => {
  if (!key) return { isLocked: false };
  const entry = loginAttemptsStore.get(key);
  if (!entry) return { isLocked: false };

  if (entry.lockedUntil && entry.lockedUntil > Date.now()) {
    const remainingSeconds = Math.ceil((entry.lockedUntil - Date.now()) / 1000);
    return { isLocked: true, remainingSeconds, lockedUntil: entry.lockedUntil };
  }

  if (entry.lockedUntil && entry.lockedUntil <= Date.now()) {
    loginAttemptsStore.delete(key);
  }
  return { isLocked: false };
};

const recordFailedAttempt = (key) => {
  if (!key) return { locked: false, attemptsRemaining: MAX_FAILED_LOGIN_ATTEMPTS };
  const now = Date.now();
  const current = loginAttemptsStore.get(key) || { attempts: 0, lockedUntil: null, lastAttemptAt: now };

  if (current.lockedUntil && current.lockedUntil <= now) {
    current.attempts = 0;
    current.lockedUntil = null;
  }

  current.attempts += 1;
  current.lastAttemptAt = now;

  if (current.attempts >= MAX_FAILED_LOGIN_ATTEMPTS) {
    current.lockedUntil = now + LOGIN_LOCKOUT_MS;
    loginAttemptsStore.set(key, current);
    const remainingSeconds = Math.ceil(LOGIN_LOCKOUT_MS / 1000);
    return { locked: true, remainingSeconds, attemptsRemaining: 0 };
  }

  loginAttemptsStore.set(key, current);
  return {
    locked: false,
    attemptsRemaining: MAX_FAILED_LOGIN_ATTEMPTS - current.attempts
  };
};

const clearLoginAttempts = (key) => {
  if (key) loginAttemptsStore.delete(key);
};

const clearOtpCodeOnly = async (email) => {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!normalizedEmail) return;

  const existingTimer = otpExpiryTimers.get(normalizedEmail);
  if (existingTimer) {
    clearTimeout(existingTimer);
    otpExpiryTimers.delete(normalizedEmail);
  }

  const memRecord = otpMemoryStore.get(normalizedEmail);
  if (memRecord) {
    otpMemoryStore.set(normalizedEmail, {
      ...memRecord,
      otp_code: null,
      expires_at: null,
      updated_at: new Date().toISOString()
    });
  }

  try {
    await supabase
      .from(DB_TABLES.PASSWORD_RESET_OTPS)
      .update({
        [PASSWORD_RESET_OTPS_FIELDS.OTP_CODE]: null,
        [PASSWORD_RESET_OTPS_FIELDS.EXPIRES_AT]: null,
        [PASSWORD_RESET_OTPS_FIELDS.UPDATED_AT]: new Date().toISOString()
      })
      .eq(PASSWORD_RESET_OTPS_FIELDS.USER_EMAIL, normalizedEmail);
  } catch (err) {
    console.error('[OTP Clear Error]', err.message);
  }
};

const scheduleOtpCleanup = (email, delayMs = OTP_VALIDITY_MS) => {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!normalizedEmail) return;

  const existingTimer = otpExpiryTimers.get(normalizedEmail);
  if (existingTimer) {
    clearTimeout(existingTimer);
  }

  const timer = setTimeout(() => {
    clearOtpCodeOnly(normalizedEmail);
  }, delayMs);

  if (typeof timer.unref === 'function') {
    timer.unref();
  }
  otpExpiryTimers.set(normalizedEmail, timer);
};

const JWT_SECRET = process.env.JWT_SECRET || 'super_secure_jwt_marketplace_secret_key_bangladesh_2026_983742';

// In-memory session cache (no hardcoded admin accounts; admins & freelancers authenticate via TeachFuture DB)
const memoryStore = {
  users: [],
  wallets: {},
  profiles: {},
  security_logs: []
};

/**
 * Register Buyer
 */
export const registerBuyer = async (req, res, next) => {
  try {
    const { username, email, phone, password, company_name, referral_code } = req.body;

    if (!username || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'All fields (Username, Email, Phone, Password) are mandatory.'
      });
    }

    // Check existing
    const existing = memoryStore.users.find(u => u.email === email || u.username === username);
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email or username already exists.'
      });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const userId = uuidv4();
    const myReferralCode = 'BUY' + Math.random().toString(36).substring(2, 8).toUpperCase();

    const newUser = {
      id: userId,
      username,
      email,
      phone,
      password_hash,
      role: 'buyer',
      status: 'active',
      referral_code: myReferralCode,
      created_at: new Date().toISOString()
    };

    memoryStore.users.push(newUser);
    memoryStore.wallets[userId] = {
      id: uuidv4(),
      user_id: userId,
      promotion_balance: 0.00,
      pending_balance: 0.00,
      available_balance: 0.00,
      withdrawable_balance: 0.00,
      currency: 'BDT'
    };
    memoryStore.profiles[userId] = {
      id: uuidv4(),
      user_id: userId,
      company_name: company_name || '',
      total_spent: 0.00,
      orders_count: 0
    };

    // Try Supabase insert gracefully
    try {
      await supabase.from(DB_TABLES.USERS).insert([newUser]);
      await supabase.from(DB_TABLES.WALLETS).insert([memoryStore.wallets[userId]]);
      await supabase.from(DB_TABLES.BUYER_PROFILES).insert([memoryStore.profiles[userId]]);
    } catch (e) {
      // In-memory fallback handles state smoothly
    }

    const token = jwt.sign(
      { id: userId, username, email, role: 'buyer', status: 'active' },
      JWT_SECRET,
      { expiresIn: tokenExpiry }
    );

    return res.status(201).json({
      success: true,
      message: 'Buyer registration successful! Welcome to MicroJob BD.',
      token,
      user: {
        id: userId,
        username,
        email,
        phone,
        role: 'buyer',
        referral_code: myReferralCode
      }
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Register Freelancer (Disabled)
 * Freelancers must sign in directly using their TeachFuture Global credentials.
 */
export const registerFreelancer = async (req, res) => {
  return res.status(403).json({
    success: false,
    message: 'Freelancer registration is disabled. Please sign in using your TeachFuture Global account.'
  });
};

/**
 * Universal Login (Buyer, Freelancer, Admin)
 * 1. Checks local Admin & Buyer credentials against Marketplace DB.
 * 2. Authenticates Freelancers externally against teachfutureglobal.com all_user table using bcrypt.
 * 3. Auto-provisions / maps verified Freelancers into Marketplace DB with ৳100 Promotion Balance (no password duplication).
 * 4. Issues Marketplace JWT session token for seamless dashboard access.
 */
export const login = async (req, res, next) => {
  try {
    const { identifier, password, two_factor_code, remember_me } = req.body;
    const tokenExpiry = remember_me ? '1d' : '2h';

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'User ID, Email, or Phone and Password are required.'
      });
    }

    const rawInput = String(identifier).trim();
    const cleanId = rawInput.replace(/^@/, '');
    const atId = `@${cleanId}`;
    const lockKey = rawInput.toLowerCase();

    const lockState = getLockoutState(lockKey);
    if (lockState.isLocked) {
      return res.status(429).json({
        success: false,
        locked: true,
        retry_after_seconds: lockState.remainingSeconds,
        message: `Too many failed login attempts. Login locked for ${formatRemainingTime(lockState.remainingSeconds)}.`
      });
    }

    // --------------------------------------------------------------------------
    // Step 1: Check Local Marketplace DB for Admin or Buyer Accounts First
    // --------------------------------------------------------------------------
    let localUser = memoryStore.users.find(
      u => u.email?.toLowerCase() === rawInput.toLowerCase() ||
           u.username?.toLowerCase() === rawInput.toLowerCase() ||
           u.username?.toLowerCase() === cleanId.toLowerCase() ||
           u.phone === rawInput
    );

    if (!localUser) {
      try {
        const { data: dbUser, error: dbErr } = await supabase
          .from(DB_TABLES.USERS)
          .select('*')
          .or(`email.ilike.${rawInput},username.ilike.${cleanId},phone.eq.${rawInput}`)
          .maybeSingle();
        if (dbErr) {
          console.error('[Primary DB Auth Query Error]', dbErr.message);
        }
        if (dbUser) {
          localUser = dbUser;
        }
      } catch (e) {
        console.error('[Primary DB Auth Exception]', e.message);
      }
    }

    // If account is a local Buyer, verify against local password_hash (Admins & Freelancers authenticate via TeachFuture DB)
    if (localUser && localUser.role === 'buyer') {
      const isValidPassword = await bcrypt.compare(password, localUser.password_hash);
      if (!isValidPassword) {
        const failInfo = recordFailedAttempt(lockKey);
        if (failInfo.locked) {
          return res.status(429).json({
            success: false,
            locked: true,
            retry_after_seconds: failInfo.remainingSeconds,
            message: `Too many failed login attempts. Login locked for ${formatRemainingTime(failInfo.remainingSeconds)}.`
          });
        }
        return res.status(401).json({
          success: false,
          attempts_remaining: failInfo.attemptsRemaining,
          message: `Invalid credentials. ${failInfo.attemptsRemaining} attempt(s) remaining before temporary lockout.`
        });
      }

      clearLoginAttempts(lockKey);
      if (localUser.email) clearLoginAttempts(localUser.email.toLowerCase());

      if (localUser.status === 'suspended') {
        return res.status(403).json({
          success: false,
          message: 'Your account is currently suspended. Please contact customer support.'
        });
      }

      const token = jwt.sign(
        {
          id: localUser.id,
          username: localUser.username,
          email: localUser.email,
          role: 'buyer',
          status: localUser.status
        },
        JWT_SECRET,
        { expiresIn: tokenExpiry }
      );

      const wallet = memoryStore.wallets[localUser.id] || {
        promotion_balance: 0.00,
        pending_balance: 0.00,
        available_balance: 0.00,
        withdrawable_balance: 0.00,
        currency: 'BDT'
      };

      return res.status(200).json({
        success: true,
        message: 'Sign in successful. Welcome back!',
        token,
        user: {
          id: localUser.id,
          username: localUser.username,
          email: localUser.email,
          phone: localUser.phone,
          role: 'buyer',
          status: localUser.status,
          payout_method: localUser.payout_method,
          payout_account_number: localUser.payout_account_number,
          referral_code: localUser.referral_code
        },
        wallet
      });
    }

    // --------------------------------------------------------------------------
    // Step 2: Freelancer Authentication via Secondary Client (teachfutureglobal.com all_user)
    // --------------------------------------------------------------------------
    let tfUser = null;
    try {
      const { data: tfUsers, error: tfError } = await teachfutureSupabase
        .from('all_user')
        .select('*')
        .or(`user_id.ilike.${cleanId},user_id.ilike.${atId},email.ilike.${rawInput},phone.ilike.${rawInput}`)
        .limit(1);

      if (tfUsers && tfUsers.length > 0) {
        tfUser = tfUsers[0];
      }
    } catch (err) {
      console.error('[Secondary DB Auth Error]', err.message);
    }

    // If not found in TeachFuture, check if user exists as local marketplace freelancer (e.g. registered locally in dev/testing)
    if (!tfUser) {
      if (localUser && localUser.password_hash && localUser.password_hash !== 'EXTERNAL_AUTH_TEACHFUTURE') {
        const isValidLocal = await bcrypt.compare(password, localUser.password_hash);
        if (isValidLocal) {
          clearLoginAttempts(lockKey);
          const token = jwt.sign(
            {
              id: localUser.id,
              username: localUser.username,
              email: localUser.email,
              role: 'freelancer',
              status: localUser.status
            },
            JWT_SECRET,
            { expiresIn: '7d' }
          );
          const wallet = memoryStore.wallets[localUser.id] || {
            promotion_balance: 100.00,
            pending_balance: 0.00,
            available_balance: 0.00,
            withdrawable_balance: 0.00,
            currency: 'BDT'
          };
          return res.status(200).json({
            success: true,
            message: 'Sign in successful. Welcome back!',
            token,
            user: localUser,
            wallet
          });
        }
      }

      const failInfo = recordFailedAttempt(lockKey);
      if (failInfo.locked) {
        return res.status(429).json({
          success: false,
          locked: true,
          retry_after_seconds: failInfo.remainingSeconds,
          message: `Too many failed login attempts. Login locked for ${formatRemainingTime(failInfo.remainingSeconds)}.`
        });
      }
      return res.status(401).json({
        success: false,
        attempts_remaining: failInfo.attemptsRemaining,
        message: `Invalid credentials. ${failInfo.attemptsRemaining} attempt(s) remaining before temporary lockout.`
      });
    }

    // --------------------------------------------------------------------------
    // Step 3: Verify TeachFuture User Password via bcrypt
    // --------------------------------------------------------------------------
    const storedPassword = String(tfUser.password || '').trim();
    let isPasswordValid = false;

    if (storedPassword) {
      if (storedPassword.startsWith('$2')) {
        try {
          isPasswordValid = await bcrypt.compare(String(password).trim(), storedPassword);
        } catch (e) {
          isPasswordValid = false;
        }
      } else {
        // Legacy plain text match
        isPasswordValid = (storedPassword === String(password).trim());
      }
    }

    if (!isPasswordValid) {
      const failInfo = recordFailedAttempt(lockKey);
      if (failInfo.locked) {
        return res.status(429).json({
          success: false,
          locked: true,
          retry_after_seconds: failInfo.remainingSeconds,
          message: `Too many failed login attempts. Login locked for ${formatRemainingTime(failInfo.remainingSeconds)}.`
        });
      }
      return res.status(401).json({
        success: false,
        attempts_remaining: failInfo.attemptsRemaining,
        message: `Invalid credentials. ${failInfo.attemptsRemaining} attempt(s) remaining before temporary lockout.`
      });
    }

    clearLoginAttempts(lockKey);

    // Verify account status in TeachFuture
    if (tfUser.status === 'suspended') {
      return res.status(403).json({
        success: false,
        message: 'Your TeachFuture account is suspended. Please contact customer support.'
      });
    }
    if (tfUser.status === 'rejected' || tfUser.status === 'deleted') {
      return res.status(403).json({
        success: false,
        message: 'Your TeachFuture account is permanently disabled.'
      });
    }

    // --------------------------------------------------------------------------
    // Step 4: Role Resolution & Auto-Provisioning / Mapping in Marketplace's Own DB
    // --------------------------------------------------------------------------
    const isTeachFutureAdmin = ['admin', 'super_admin'].includes(String(tfUser.role || '').toLowerCase().trim());
    const resolvedRole = isTeachFutureAdmin ? 'admin' : 'freelancer';

    const cleanUsername = String(tfUser.user_id || tfUser.name || 'user_' + cleanId).replace(/^@/, '').trim();
    const cleanEmail = tfUser.email ? String(tfUser.email).trim().toLowerCase() : `${cleanId.toLowerCase()}@teachfutureglobal.com`;
    const cleanPhone = String(tfUser.phone || tfUser.payment_number || '').trim();

    // Map payout method if valid ('bkash', 'nagad', 'rocket', 'upay')
    const rawMethod = String(tfUser.payment_method || '').toLowerCase().trim();
    const validPayoutMethod = ['bkash', 'nagad', 'rocket', 'upay'].includes(rawMethod) ? rawMethod : null;
    const payoutNumber = tfUser.payment_number || tfUser.payment_account || null;

    // Check if user already mapped in Marketplace DB
    let matchedUser = memoryStore.users.find(
      u => u.username.toLowerCase() === cleanUsername.toLowerCase() ||
           (cleanEmail && u.email.toLowerCase() === cleanEmail.toLowerCase())
    );

    if (!matchedUser) {
      try {
        const { data: dbFound } = await supabase
          .from(DB_TABLES.USERS)
          .select('*')
          .or(`username.ilike.${cleanUsername},email.ilike.${cleanEmail}`)
          .maybeSingle();
        if (dbFound) {
          matchedUser = dbFound;
        }
      } catch (e) {}
    }

    let userId;
    let isNewProvision = false;

    if (matchedUser) {
      userId = matchedUser.id;
      matchedUser.role = resolvedRole;
      matchedUser.last_login_at = new Date().toISOString();
      if (!memoryStore.users.some(u => u.id === matchedUser.id)) {
        memoryStore.users.push(matchedUser);
      }
      if (resolvedRole !== 'admin') {
        try {
          await supabase
            .from(DB_TABLES.USERS)
            .update({ last_login_at: matchedUser.last_login_at })
            .eq('id', userId);
        } catch (e) {}
      }
    } else {
      // Provision new user record (Admin stays in session memory without duplicating admin row into Marketplace DB)
      isNewProvision = true;
      userId = uuidv4();
      const referralCode = (isTeachFutureAdmin ? 'ADM' : 'FL') + Math.random().toString(36).substring(2, 8).toUpperCase();

      matchedUser = {
        id: userId,
        username: cleanUsername,
        email: cleanEmail,
        phone: cleanPhone || '01800000000',
        password_hash: 'EXTERNAL_AUTH_TEACHFUTURE', // Passwords not duplicated in Marketplace DB
        role: resolvedRole,
        status: 'active',
        referral_code: referralCode,
        payout_method: validPayoutMethod,
        payout_account_number: payoutNumber,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        last_login_at: new Date().toISOString()
      };

      memoryStore.users.push(matchedUser);

      if (resolvedRole !== 'admin') {
        try {
          await supabase.from(DB_TABLES.USERS).insert([matchedUser]);
        } catch (e) {}
      }
    }

    let wallet = memoryStore.wallets[userId];

    if (resolvedRole === 'freelancer') {
      // Ensure Local Wallet with ৳100 Promotion Balance
      if (!wallet) {
        try {
          const { data: dbWallet } = await supabase
            .from(DB_TABLES.WALLETS)
            .select('*')
            .eq('user_id', userId)
            .maybeSingle();
          if (dbWallet) {
            wallet = dbWallet;
            memoryStore.wallets[userId] = dbWallet;
          }
        } catch (e) {}
      }

      if (!wallet) {
        const walletId = uuidv4();
        const signupBonus = 100.00; // Mandatory ৳100 Promotion Balance
        wallet = {
          id: walletId,
          user_id: userId,
          promotion_balance: signupBonus,
          pending_balance: 0.00,
          available_balance: 0.00,
          withdrawable_balance: 0.00,
          currency: 'BDT',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };

        memoryStore.wallets[userId] = wallet;

        const initialTx = {
          id: uuidv4(),
          wallet_id: walletId,
          user_id: userId,
          transaction_type: 'credit',
          balance_type: 'promotion',
          amount: signupBonus,
          fee: 0.00,
          balance_before: 0.00,
          balance_after: signupBonus,
          reference_type: 'registration_bonus',
          reference_id: 'TEACHFUTURE-LINK-BONUS',
          idempotency_key: `BONUS-${userId}`,
          description: 'TeachFuture freelancer signup promotional bonus credited (Non-withdrawable)',
          created_at: new Date().toISOString()
        };

        if (walletStore && walletStore.transactions) {
          walletStore.transactions.unshift(initialTx);
        }

        try {
          await supabase.from(DB_TABLES.WALLETS).insert([wallet]);
          await supabase.from(DB_TABLES.WALLET_TRANSACTIONS).insert([initialTx]);
        } catch (e) {}
      }

      // Ensure Freelancer Profile exists in Marketplace DB
      if (!memoryStore.profiles[userId]) {
        const newProfile = {
          id: uuidv4(),
          user_id: userId,
          completed_tasks_count: 0,
          pending_tasks_count: 0,
          total_earned: 0.00,
          rating: 5.00,
          compulsory_contribution_target: 500.00,
          compulsory_contribution_paid: 0.00,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        memoryStore.profiles[userId] = newProfile;
        try {
          await supabase.from(DB_TABLES.FREELANCER_PROFILES).insert([newProfile]);
        } catch (e) {}
      }
    } else if (!wallet) {
      wallet = {
        promotion_balance: 0.00,
        pending_balance: 0.00,
        available_balance: 0.00,
        withdrawable_balance: 0.00,
        currency: 'BDT'
      };
    }

    // --------------------------------------------------------------------------
    // Step 5: Issue Marketplace JWT Session Token
    // --------------------------------------------------------------------------
    const token = jwt.sign(
      {
        id: matchedUser.id,
        username: matchedUser.username,
        email: matchedUser.email,
        role: resolvedRole,
        status: matchedUser.status || 'active',
        ...(resolvedRole === 'admin' ? { two_factor_verified: true } : {})
      },
      JWT_SECRET,
      { expiresIn: tokenExpiry }
    );

    return res.status(200).json({
      success: true,
      message:
        resolvedRole === 'admin'
          ? 'Admin sign in verified via TeachFuture Global. Welcome back!'
          : isNewProvision
          ? 'TeachFuture account connected! ৳100 Promotion Balance credited to your marketplace wallet.'
          : 'Sign in successful. Welcome back!',
      token,
      user: {
        id: matchedUser.id,
        username: matchedUser.username,
        email: matchedUser.email,
        phone: matchedUser.phone,
        role: resolvedRole,
        status: matchedUser.status,
        payout_method: matchedUser.payout_method,
        payout_account_number: matchedUser.payout_account_number,
        referral_code: matchedUser.referral_code
      },
      wallet
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get Current User Profile & Balances
 */
export const getMe = async (req, res, next) => {
  try {
    const userId = req.user.id;
    let user = memoryStore.users.find(u => u.id === userId);

    if (!user) {
      try {
        const { data: dbUser } = await supabase
          .from(DB_TABLES.USERS)
          .select('*')
          .eq('id', userId)
          .maybeSingle();
        if (dbUser) {
          user = dbUser;
          memoryStore.users.push(dbUser);
        }
      } catch (e) {}
    }

    if (!user) {
      if (req.user && req.user.id) {
        // Serverless cold-start resilience: reconstruct session user from verified JWT
        user = {
          id: req.user.id,
          username: req.user.username,
          email: req.user.email,
          phone: '',
          role: req.user.role,
          status: req.user.status || 'active',
          created_at: new Date().toISOString()
        };
      } else {
        return res.status(404).json({
          success: false,
          message: 'User profile not found.'
        });
      }
    }

    let wallet = memoryStore.wallets[userId];
    if (!wallet) {
      try {
        const { data: dbWallet } = await supabase
          .from(DB_TABLES.WALLETS)
          .select('*')
          .eq('user_id', userId)
          .maybeSingle();
        if (dbWallet) {
          wallet = dbWallet;
          memoryStore.wallets[userId] = dbWallet;
        }
      } catch (e) {}
    }

    if (!wallet) {
      wallet = {
        promotion_balance: 0.00,
        pending_balance: 0.00,
        available_balance: 0.00,
        withdrawable_balance: 0.00,
        currency: 'BDT'
      };
    }

    let profile = memoryStore.profiles[userId];
    if (!profile) {
      try {
        const profileTable = user.role === 'buyer' ? DB_TABLES.BUYER_PROFILES : DB_TABLES.FREELANCER_PROFILES;
        const { data: dbProfile } = await supabase
          .from(profileTable)
          .select('*')
          .eq('user_id', userId)
          .maybeSingle();
        if (dbProfile) {
          profile = dbProfile;
          memoryStore.profiles[userId] = dbProfile;
        }
      } catch (e) {}
    }

    const rankSummary = user.role === 'freelancer'
      ? getFreelancerRankSummary(userId, profile || {}, walletStore.transactions || [])
      : null;

    return res.status(200).json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
        payout_method: user.payout_method,
        payout_account_number: user.payout_account_number,
        referral_code: user.referral_code,
        created_at: user.created_at
      },
      wallet,
      profile: {
        ...(profile || {}),
        ...(rankSummary ? { rank_summary: rankSummary } : {})
      }
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Update Profile or Payout Settings
 */
export const updateProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { phone, payout_method, payout_account_number, company_name } = req.body;

    const user = memoryStore.users.find(u => u.id === userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (phone) user.phone = phone;
    if (payout_method) user.payout_method = payout_method;
    if (payout_account_number) user.payout_account_number = payout_account_number;

    if (company_name && memoryStore.profiles[userId]) {
      memoryStore.profiles[userId].company_name = company_name;
    }

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Request Password Reset OTP (Buyer Only)
 * Checks the Marketplace `users` table for a buyer email, enforces send cooldowns,
 * generates a 6-digit OTP valid for 2 minutes, and clears `otp_code` on expiry while keeping `user_email`.
 */
export const requestBuyerPasswordResetOtp = async (req, res, next) => {
  try {
    const rawEmail = String(req.body?.email || '').trim().toLowerCase();
    if (!rawEmail) {
      return res.status(400).json({
        success: false,
        message: 'Please enter your registered buyer email address.'
      });
    }

    // Check `users` table in Primary DB (and memoryStore) for a buyer account with this email
    let buyerUser = memoryStore.users.find(
      (u) => u.email?.toLowerCase() === rawEmail && u.role === 'buyer'
    );

    if (!buyerUser) {
      try {
        const { data: dbBuyer, error: dbErr } = await supabase
          .from(DB_TABLES.USERS)
          .select('*')
          .ilike(USERS_FIELDS.EMAIL, rawEmail)
          .eq(USERS_FIELDS.ROLE, 'buyer')
          .maybeSingle();

        if (dbErr) {
          console.error('[Forgot Password User Lookup Error]', dbErr.message);
        }
        if (dbBuyer) {
          buyerUser = dbBuyer;
        }
      } catch (err) {
        console.error('[Forgot Password Lookup Exception]', err.message);
      }
    }

    if (!buyerUser) {
      return res.status(404).json({
        success: false,
        message: 'No buyer account found with this email address.'
      });
    }

    // Retrieve existing OTP state from DB or in-memory mirror
    let existingOtpRecord = otpMemoryStore.get(rawEmail) || null;
    try {
      const { data: dbOtp } = await supabase
        .from(DB_TABLES.PASSWORD_RESET_OTPS)
        .select('*')
        .eq(PASSWORD_RESET_OTPS_FIELDS.USER_EMAIL, rawEmail)
        .maybeSingle();
      if (dbOtp) {
        existingOtpRecord = dbOtp;
      }
    } catch (err) {
      // Fallback gracefully to otpMemoryStore if table is not yet migrated
    }

    const now = Date.now();

    // Clear expired OTP code while preserving user_email
    if (existingOtpRecord?.otp_code && existingOtpRecord?.expires_at) {
      const expiresMs = new Date(existingOtpRecord.expires_at).getTime();
      if (Number.isFinite(expiresMs) && expiresMs <= now) {
        await clearOtpCodeOnly(rawEmail);
        existingOtpRecord.otp_code = null;
        existingOtpRecord.expires_at = null;
      }
    }

    // Enforce 60-second resend cooldown
    if (existingOtpRecord?.last_sent_at) {
      const lastSentMs = new Date(existingOtpRecord.last_sent_at).getTime();
      const elapsed = now - lastSentMs;
      if (Number.isFinite(lastSentMs) && elapsed < OTP_RESEND_COOLDOWN_MS) {
        const waitSeconds = Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000);
        return res.status(429).json({
          success: false,
          retry_after_seconds: waitSeconds,
          message: `Please wait ${waitSeconds} second(s) before requesting another OTP.`
        });
      }
    }

    // Enforce max requests per 15-minute window
    let nextRequestCount = 1;
    if (existingOtpRecord?.last_sent_at) {
      const lastSentMs = new Date(existingOtpRecord.last_sent_at).getTime();
      if (Number.isFinite(lastSentMs) && now - lastSentMs < OTP_RATE_WINDOW_MS) {
        const currentCount = Number(existingOtpRecord.request_count || 0);
        if (currentCount >= OTP_MAX_REQUESTS_WINDOW) {
          return res.status(429).json({
            success: false,
            message: 'Too many OTP requests. Please try again after 15 minutes.'
          });
        }
        nextRequestCount = currentCount + 1;
      }
    }

    const otpCode = String(Math.floor(100000 + Math.random() * 900000));
    const nowIso = new Date(now).toISOString();
    const expiresAtIso = new Date(now + OTP_VALIDITY_MS).toISOString();

    const otpPayload = {
      [PASSWORD_RESET_OTPS_FIELDS.USER_EMAIL]: rawEmail,
      [PASSWORD_RESET_OTPS_FIELDS.OTP_CODE]: otpCode,
      [PASSWORD_RESET_OTPS_FIELDS.EXPIRES_AT]: expiresAtIso,
      [PASSWORD_RESET_OTPS_FIELDS.REQUEST_COUNT]: nextRequestCount,
      [PASSWORD_RESET_OTPS_FIELDS.LAST_SENT_AT]: nowIso,
      [PASSWORD_RESET_OTPS_FIELDS.UPDATED_AT]: nowIso
    };

    otpMemoryStore.set(rawEmail, otpPayload);

    try {
      await supabase
        .from(DB_TABLES.PASSWORD_RESET_OTPS)
        .upsert(otpPayload, { onConflict: PASSWORD_RESET_OTPS_FIELDS.USER_EMAIL });
    } catch (err) {
      console.error('[OTP Upsert Error]', err.message);
    }

    scheduleOtpCleanup(rawEmail, OTP_VALIDITY_MS);

    await sendEmail({
      to: rawEmail,
      subject: 'MicroJobBD Buyer Password Reset OTP',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #0f766e; margin-bottom: 12px;">Password Reset Verification</h2>
          <p style="color: #334155; font-size: 14px; line-height: 1.5;">
            We received a request to reset the password for your MicroJobBD Buyer account (<strong>${rawEmail}</strong>).
          </p>
          <div style="margin: 20px 0; padding: 16px; background-color: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; text-align: center;">
            <span style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #0f172a;">${otpCode}</span>
          </div>
          <p style="color: #64748b; font-size: 12px;">
            This OTP is valid for <strong>2 minutes</strong>. If you did not request a password reset, you can safely ignore this email.
          </p>
        </div>
      `
    });

    return res.status(200).json({
      success: true,
      message: 'A 6-digit OTP has been sent to your email. It is valid for 2 minutes.',
      expires_in_seconds: 120,
      resend_cooldown_seconds: 60
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Verify OTP and Reset Buyer Password
 * Validates the 2-minute OTP; if expired, clears `otp_code` while keeping `user_email`.
 * On valid OTP, updates password hash in `users`, clears `otp_code`, and lifts any login lockout.
 */
export const verifyOtpAndResetPassword = async (req, res, next) => {
  try {
    const rawEmail = String(req.body?.email || '').trim().toLowerCase();
    const otpCode = String(req.body?.otp_code || '').trim();
    const newPassword = String(req.body?.new_password || '');

    if (!rawEmail || !otpCode || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Email, OTP code, and new password are required.'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long.'
      });
    }

    let buyerUser = memoryStore.users.find(
      (u) => u.email?.toLowerCase() === rawEmail && u.role === 'buyer'
    );

    if (!buyerUser) {
      try {
        const { data: dbBuyer } = await supabase
          .from(DB_TABLES.USERS)
          .select('*')
          .ilike(USERS_FIELDS.EMAIL, rawEmail)
          .eq(USERS_FIELDS.ROLE, 'buyer')
          .maybeSingle();
        if (dbBuyer) buyerUser = dbBuyer;
      } catch (err) {}
    }

    if (!buyerUser) {
      return res.status(404).json({
        success: false,
        message: 'No buyer account found with this email address.'
      });
    }

    let otpRecord = otpMemoryStore.get(rawEmail) || null;
    try {
      const { data: dbOtp } = await supabase
        .from(DB_TABLES.PASSWORD_RESET_OTPS)
        .select('*')
        .eq(PASSWORD_RESET_OTPS_FIELDS.USER_EMAIL, rawEmail)
        .maybeSingle();
      if (dbOtp) otpRecord = dbOtp;
    } catch (err) {}

    if (!otpRecord || !otpRecord.otp_code) {
      return res.status(400).json({
        success: false,
        message: 'No active OTP found or the OTP has expired. Please request a new code.'
      });
    }

    const expiresMs = otpRecord.expires_at ? new Date(otpRecord.expires_at).getTime() : 0;
    if (!expiresMs || expiresMs <= Date.now()) {
      await clearOtpCodeOnly(rawEmail);
      return res.status(400).json({
        success: false,
        expired: true,
        message: 'OTP has expired. Please request a new verification code.'
      });
    }

    if (String(otpRecord.otp_code).trim() !== otpCode) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP code. Please double-check and try again.'
      });
    }

    const newPasswordHash = await bcrypt.hash(newPassword, 10);

    // Update memoryStore and Supabase users table
    const memIdx = memoryStore.users.findIndex((u) => u.id === buyerUser.id);
    if (memIdx !== -1) {
      memoryStore.users[memIdx].password_hash = newPasswordHash;
    }

    try {
      const { error: updateErr } = await supabase
        .from(DB_TABLES.USERS)
        .update({
          [USERS_FIELDS.PASSWORD_HASH]: newPasswordHash,
          [USERS_FIELDS.UPDATED_AT]: new Date().toISOString()
        })
        .eq(USERS_FIELDS.ID, buyerUser.id);

      if (updateErr) {
        console.error('[Password Reset DB Update Error]', updateErr.message);
      }
    } catch (err) {
      console.error('[Password Reset DB Exception]', err.message);
    }

    // Clear OTP code while preserving user_email in password_reset_otps
    await clearOtpCodeOnly(rawEmail);

    // Lift any active login lockout for this buyer
    clearLoginAttempts(rawEmail);
    if (buyerUser.username) clearLoginAttempts(buyerUser.username.toLowerCase());
    if (buyerUser.phone) clearLoginAttempts(buyerUser.phone);

    return res.status(200).json({
      success: true,
      message: 'Password reset successful. You can now sign in with your new password.'
    });
  } catch (err) {
    next(err);
  }
};

export { memoryStore, clearOtpCodeOnly, loginAttemptsStore, otpMemoryStore };

export const getMyNotifications = async (req, res, next) => {
  try {
    if (req.user?.role === 'admin') {
      await checkAndEscalateOverdueProofs();
    }
    const notifications = await getUserNotifications(req.user);
    return res.status(200).json({ success: true, notifications });
  } catch (err) {
    next(err);
  }
};

export const markMyNotificationRead = async (req, res, next) => {
  try {
    await markNotificationRead(req.user, req.params.id);
    return res.status(200).json({ success: true });
  } catch (err) {
    next(err);
  }
};

export const markAllMyNotificationsRead = async (req, res, next) => {
  try {
    await markAllNotificationsRead(req.user);
    return res.status(200).json({ success: true });
  } catch (err) {
    next(err);
  }
};
