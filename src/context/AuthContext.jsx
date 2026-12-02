// ==============================================================================
// Authentication Context & Session Provider
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Manages User State, Roles (buyer, freelancer, admin), Wallet, and Auth Tokens.
// ==============================================================================

import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api.js';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [profile, setProfile] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('microjob_token') || null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCurrentUser = async () => {
    try {
      if (!localStorage.getItem('microjob_token')) {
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
      localStorage.removeItem('microjob_token');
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

  const login = async (identifier, password, twoFactorCode = '') => {
    const res = await api.login({ identifier, password, two_factor_code: twoFactorCode });
    if (res.require_2fa) {
      return res; // Prompt for 2FA code
    }
    if (res.success && res.token) {
      localStorage.setItem('microjob_token', res.token);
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
    localStorage.removeItem('microjob_token');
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
