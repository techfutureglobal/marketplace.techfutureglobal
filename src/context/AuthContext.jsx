// ==============================================================================
// Authentication Context & Session Provider
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Manages User State, Roles (buyer, freelancer, admin), Wallet, and Auth Tokens.
// ==============================================================================

import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api.js';

const AuthContext = createContext();

const getInitialToken = () => {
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
  return sessionStorage.getItem('microjob_token') || null;
};

const clearStoredTokens = () => {
  localStorage.removeItem('microjob_token');
  localStorage.removeItem('microjob_token_expires_at');
  sessionStorage.removeItem('microjob_token');
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [profile, setProfile] = useState(null);
  const [token, setToken] = useState(getInitialToken);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCurrentUser = async () => {
    try {
      const activeToken = getInitialToken();
      if (!activeToken) {
        setUser(null);
        setWallet(null);
        setIsLoading(false);
        return;
      }
      const data = await api.getMe();
      if (data.success) {
        setUser(data.user);
        setWallet(data.wallet);
        setProfile(data.profile);
      }
    } catch (err) {
      console.warn('[Auth] Session check failed, clearing token');
      clearStoredTokens();
      setUser(null);
      setWallet(null);
      setToken(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, [token]);

  const login = async (identifier, password, twoFactorCode = '', rememberMe = false) => {
    const res = await api.login({
      identifier,
      password,
      two_factor_code: twoFactorCode,
      remember_me: Boolean(rememberMe)
    });
    if (res.require_2fa) {
      return res; // Prompt for 2FA code
    }
    if (res.success && res.token) {
      clearStoredTokens();
      if (rememberMe) {
        // Persist session for 1 day (24 hours) without re-entering credentials
        localStorage.setItem('microjob_token', res.token);
        localStorage.setItem('microjob_token_expires_at', String(Date.now() + 24 * 60 * 60 * 1000));
      } else {
        sessionStorage.setItem('microjob_token', res.token);
      }
      setToken(res.token);
      setUser(res.user);
      setWallet(res.wallet);
    }
    return res;
  };

  const registerBuyer = async (payload) => {
    const res = await api.registerBuyer(payload);
    if (res.success && res.token) {
      localStorage.setItem('microjob_token', res.token);
      setToken(res.token);
      setUser(res.user);
    }
    return res;
  };

  const registerFreelancer = async (payload) => {
    const res = await api.registerFreelancer(payload);
    if (res.success && res.token) {
      localStorage.setItem('microjob_token', res.token);
      setToken(res.token);
      setUser(res.user);
      setWallet(res.wallet);
    }
    return res;
  };

  const logout = () => {
    clearStoredTokens();
    setToken(null);
    setUser(null);
    setWallet(null);
    setProfile(null);
  };

  const refreshProfile = async () => {
    if (token) {
      await fetchCurrentUser();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        wallet,
        profile,
        token,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        isBuyer: user?.role === 'buyer',
        isFreelancer: user?.role === 'freelancer',
        isLoading,
        login,
        registerBuyer,
        registerFreelancer,
        logout,
        refreshProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
