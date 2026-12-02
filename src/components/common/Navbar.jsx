// ==============================================================================
// Responsive Application Navigation Bar
// Modeled with precision after Fiverr dual-tier navbar reference
// Dynamic scroll-triggered search bar, smooth auto-scroll to sections
// Tier 3: Sticky Categories Bar (dynamically revealed when scrolled past active micro jobs categories)
// Solid modern colors, zero gradients, vector icons only.
// All comments in 100% professional English.
// ==============================================================================

import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { LanguageSwitcher } from './LanguageSwitcher.jsx';
import { ThemeToggle } from './ThemeToggle.jsx';
import { NotificationDropdown } from './NotificationDropdown.jsx';
import {
  Menu,
  X,
  Search,
  ArrowRight,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Briefcase,
  Grid,
  Video,
  FileQuestion
} from 'lucide-react';

// Marketplace categories list matching reference mockup
const MARKETPLACE_CATEGORIES = [
  {
    id: 'graphics',
    label: 'Graphics & Design',
    labelBn: 'গ্রাফিক্স ও ডিজাইন'
  },
  {
    id: 'tech',
    label: 'Programming & Tech',
    labelBn: 'প্রোগ্রামিং ও টেক'
  },
  {
    id: 'marketing',
    label: 'Digital Marketing',
    labelBn: 'ডিজিটাল মার্কেটিং'
  },
  {
    id: 'writing',
    label: 'Writing & Translation',
    labelBn: 'রাইটিং ও অনুবাদ'
  },
  {
    id: 'video',
    label: 'Video & Animation',
    labelBn: 'ভিডিও ও অ্যানিমেশন'
  },
  {
    id: 'ai',
    label: 'AI Services',
    labelBn: 'এআই সার্ভিসেস'
  },
  {
    id: 'audio',
    label: 'Music & Audio',
    labelBn: 'মিউজিক ও অডিও'
  }
];

export const Navbar = () => {
  const { user, isAuthenticated, isBuyer, isFreelancer, isAdmin, logout } = useAuth();
  const { isBangla, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Dynamic Scroll States:
  // 1. Search Bar visibility (when scrolled past hero search)
  // 2. 3rd Tier Categories Bar visibility (when scrolled past Live Tasks category bar)
  const [showNavSearch, setShowNavSearch] = useState(false);
  const [showCategoryRow, setShowCategoryRow] = useState(false);
  const [activeCategory, setActiveCategory] = useState('Graphics & Design');
  
  const [searchQuery, setSearchQuery] = useState('');
  const navbarPillsRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Synchronize category state with LiveTasksSection custom event
  useEffect(() => {
    const handleCategorySync = (e) => {
      if (e.detail) {
        setActiveCategory(e.detail);
      }
    };
    window.addEventListener('marketplace-category-change', handleCategorySync);
    return () => window.removeEventListener('marketplace-category-change', handleCategorySync);
  }, []);

  // Synchronize category state from URL query parameters (e.g. /jobs?category=...)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const catQuery = params.get('category');
    if (catQuery) {
      const match = MARKETPLACE_CATEGORIES.find(
        (c) => c.id.toLowerCase() === catQuery.toLowerCase() || c.label.toLowerCase() === catQuery.toLowerCase()
      );
      if (match) {
        setActiveCategory(match.label);
      }
    }
  }, [location.search]);

  // Handle category selection from navbar Tier 3:
  // Directly navigate to category page where category related jobs are shown
  const handleCategoryClick = (cat) => {
    setActiveCategory(cat.label);
    window.dispatchEvent(new CustomEvent('marketplace-category-change', { detail: cat.label }));
    navigate(`/jobs?category=${encodeURIComponent(cat.id)}`);
  };

  // Scroll listener: dynamically show navbar search & Tier 3 category bar
  useEffect(() => {
    const handleScroll = () => {
      // 1. Navbar Search Bar visibility
      const heroSearchEl = document.getElementById('hero-search-box');
      if (heroSearchEl) {
        const rect = heroSearchEl.getBoundingClientRect();
        if (rect.bottom < 70) {
          setShowNavSearch(true);
        } else {
          setShowNavSearch(false);
        }
      } else {
        if (window.scrollY > 240) {
          setShowNavSearch(true);
        } else {
          setShowNavSearch(false);
        }
      }

      // 2. Dynamic 3rd Tier Category Bar visibility
      // Always visible on /jobs page so users can immediately switch categories
      // On landing page, visible once scrolled past Active Micro Jobs categories bar down to the footer
      if (location.pathname === '/jobs') {
        setShowCategoryRow(true);
      } else {
        const catBarEl = document.getElementById('live-tasks-categories-bar');
        if (catBarEl) {
          const catRect = catBarEl.getBoundingClientRect();
          if (catRect.bottom < 75) {
            setShowCategoryRow(true);
          } else {
            setShowCategoryRow(false);
          }
        } else {
          setShowCategoryRow(false);
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [location.pathname]);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getDashboardPath = () => {
    if (isAdmin) return '/admin';
    if (isBuyer) return '/buyer';
    if (isFreelancer) return '/freelancer';
    return '/';
  };

  const getDashboardLabel = () => {
    if (isAdmin) return isBangla ? 'অ্যাডমিন প্যানেল' : 'Admin Panel';
    if (isBuyer) return isBangla ? 'বায়ার ড্যাশবোর্ড' : 'Buyer Dashboard';
    if (isFreelancer) return isBangla ? 'ফ্রিল্যান্সার ড্যাশবোর্ড' : 'Freelancer Dashboard';
    return 'Dashboard';
  };

  // Smooth scroll handler to target landing page section
  const handleScrollTo = (e, targetId) => {
    e.preventDefault();
    if (location.pathname !== '/') {
      navigate(`/#${targetId}`);
      setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    } else {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
    setMobileMenuOpen(false);
  };

  // Search form submit handler
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/jobs?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/jobs');
    }
    setMobileMenuOpen(false);
  };

  // Sub-navigation bar category items (Cleaned and aligned with directives)
  const subNavItems = [
    {
      label: isBangla ? 'বিজনেস এসেনশিয়াল' : 'Business Essential',
      targetId: 'business-essentials',
      icon: Briefcase
    },
    {
      label: isBangla ? 'সব ক্যাটাগরি' : 'All categories',
      targetId: 'active-micro-jobs',
      icon: Grid
    },
    {
      label: isBangla ? 'ফ্রিল্যান্সার স্টোরিজ' : 'Freelancer stories',
      targetId: 'freelancer-stories',
      icon: Video
    },
    {
      label: isBangla ? 'সাধারণ জিজ্ঞাসা' : 'FAQ',
      targetId: 'faq',
      icon: FileQuestion
    }
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-white dark:bg-gray-900 border-b border-slate-200 dark:border-gray-800 transition-colors select-none shadow-sm">
      
      {/* ===================================================================== */}
      {/* TIER 1: PRIMARY TOP HEADER (BRAND, SCROLL SEARCH BAR, AUTH)           */}
      {/* ===================================================================== */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-[68px] gap-3 sm:gap-6">
          
          {/* Brand Wordmark (Fiverr-Style Minimalist Aesthetic) */}
          <Link
            to="/"
            className="flex items-center gap-1 group text-slate-900 dark:text-white transition-all duration-200 hover:-translate-y-0.5 active:scale-95 shrink-0"
          >
            <span className="text-2xl sm:text-[28px] font-black tracking-tight leading-none">
              MicroJob<span className="text-[#0f766e] dark:text-teal-400">BD</span>
              <span className="text-emerald-500 font-black text-3xl">.</span>
            </span>
          </Link>

          {/* Dynamic Scroll-Triggered Search Bar (Modern, Professional Compound Input) */}
          <div
            className={`flex-1 max-w-lg mx-2 sm:mx-6 transition-all duration-300 ease-out ${
              showNavSearch
                ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                : 'opacity-0 scale-95 -translate-y-2 pointer-events-none hidden sm:block'
            }`}
          >
            <form onSubmit={handleSearchSubmit} className="relative flex items-center w-full group">
              <div className="relative flex items-center w-full bg-slate-50 dark:bg-gray-800/80 hover:bg-slate-100/80 dark:hover:bg-gray-800 focus-within:bg-white dark:focus-within:bg-gray-900 border border-slate-200 dark:border-gray-700 focus-within:border-[#0f766e] dark:focus-within:border-teal-400 focus-within:ring-4 focus-within:ring-[#0f766e]/10 dark:focus-within:ring-teal-400/15 rounded-full transition-all duration-200 shadow-sm">
                
                {/* Search Icon Badge */}
                <div className="pl-3.5 pr-2 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#0f766e] dark:group-focus-within:text-teal-400 transition-colors">
                  <Search className="w-4 h-4 stroke-[2.2]" />
                </div>

                {/* Search Input */}
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    isBangla
                      ? 'কাজের ধরন খুঁজুন (যেমন: পেজ লাইক, সাবস্ক্রাইব, রিভিউ)...'
                      : 'Search micro jobs (e.g. Facebook Like, YouTube Sub)...'
                  }
                  className="w-full py-2 pr-2 text-xs sm:text-[14px] bg-transparent text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 font-medium focus:outline-none"
                />

                {/* Clear Input Button */}
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search input"
                    className="p-1 mr-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}

                {/* High-Contrast Search Submit Button */}
                <button
                  type="submit"
                  aria-label="Submit search"
                  className="mr-1.5 px-3.5 sm:px-4 py-1.5 bg-slate-900 hover:bg-[#0f766e] dark:bg-white dark:hover:bg-teal-400 text-white dark:text-slate-900 dark:hover:text-slate-950 text-xs sm:text-[13px] font-bold rounded-full transition-all duration-200 active:scale-95 shadow-sm flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <span>{isBangla ? 'খুঁজুন' : 'Search'}</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[2.2]" />
                </button>

              </div>
            </form>
          </div>

          {/* Desktop Right Controls */}
          <div className="hidden lg:flex items-center gap-5 xl:gap-6 shrink-0">
            
            {/* Freelance on MicroJob Link */}
            <Link
              to={
                isAuthenticated
                  ? isFreelancer
                    ? '/freelancer'
                    : '/buyer'
                  : '/login'
              }
              className="text-[15px] sm:text-base font-semibold text-slate-700 dark:text-gray-200 hover:text-teal-700 dark:hover:text-teal-400 transition-all duration-200 hover:-translate-y-0.5 active:scale-95 cursor-pointer"
            >
              {isBangla ? 'ফ্রিল্যান্সার হিসেবে কাজ করুন' : 'Freelance on MicroJob'}
            </Link>

            {/* Language Switcher Button (🌐 EN / 🌐 BN) */}
            <div className="transition-all duration-200 hover:-translate-y-0.5 active:scale-95">
              <LanguageSwitcher showText={true} />
            </div>

            {/* Theme Toggle (Dark / Light Mode) */}
            <div className="transition-all duration-200 hover:-translate-y-0.5 active:scale-95">
              <ThemeToggle />
            </div>

            {/* Subtle Vertical Divider */}
            <span className="h-4 w-px bg-slate-300 dark:bg-gray-700"></span>

            {/* Auth Actions */}
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <NotificationDropdown />
                <Link
                  to={getDashboardPath()}
                  className="inline-flex items-center gap-2 px-4 py-2 text-[15px] font-bold text-white bg-slate-900 hover:bg-black dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 rounded-lg transition-all duration-200 hover:-translate-y-0.5 active:scale-95 shadow-sm"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>{getDashboardLabel()}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="p-2 text-slate-600 dark:text-gray-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg transition-all duration-200 hover:-translate-y-0.5 active:scale-95"
                  title={isBangla ? 'লগআউট' : 'Logout'}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Link
                  to="/login"
                  className="text-[15px] sm:text-base font-bold text-slate-800 dark:text-gray-200 hover:text-teal-700 dark:hover:text-teal-400 transition-all duration-200 hover:-translate-y-0.5 active:scale-95 cursor-pointer"
                >
                  {isBangla ? 'সাইন ইন' : 'Sign In'}
                </Link>
                <Link
                  to="/register"
                  className="px-6 py-2.5 rounded-lg bg-slate-900 hover:bg-black dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 text-white font-bold text-[15px] transition-all duration-200 hover:-translate-y-0.5 active:scale-95 shadow-sm hover:shadow cursor-pointer"
                >
                  {isBangla ? 'যুক্ত হোন' : 'Join'}
                </Link>
              </div>
            )}

          </div>

          {/* Mobile Right Controls & Hamburger Menu */}
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <LanguageSwitcher showText={true} />
            <ThemeToggle />
            {isAuthenticated && <NotificationDropdown />}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-700 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-gray-800 transition-all duration-200 active:scale-95"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* ===================================================================== */}
      {/* TIER 2: SUB-NAVIGATION BAR (SEAMLESS - NO HORIZONTAL DIVIDER LINE)    */}
      {/* ===================================================================== */}
      <div className="hidden lg:block bg-white dark:bg-gray-900/95 pb-2">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="h-9 flex items-center gap-7 overflow-x-auto no-scrollbar">
            {subNavItems.map((item, idx) => (
              <a
                key={idx}
                href={`/#${item.targetId}`}
                onClick={(e) => handleScrollTo(e, item.targetId)}
                className="relative py-1 text-[15px] font-semibold text-slate-700 dark:text-gray-300 hover:text-teal-700 dark:hover:text-teal-400 transition-all duration-200 hover:-translate-y-0.5 active:scale-95 whitespace-nowrap cursor-pointer group"
              >
                <span>{item.label}</span>
                {/* Micro-interaction animated underline on hover */}
                <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-teal-600 dark:bg-teal-400 transition-all duration-300 group-hover:w-full"></span>
              </a>
            ))}
          </nav>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* TIER 3: DYNAMIC STICKY CATEGORIES BAR (ACTIVE WHEN SCROLLED PAST)      */}
      {/* ===================================================================== */}
      <div
        className={`w-full bg-white dark:bg-gray-900 border-t border-slate-100 dark:border-gray-800 transition-all duration-300 ease-in-out overflow-hidden ${
          showCategoryRow
            ? 'max-h-20 opacity-100 py-2 sm:py-2.5 pointer-events-auto'
            : 'max-h-0 opacity-0 py-0 pointer-events-none'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative flex items-center gap-2">
            <div
              ref={navbarPillsRef}
              className="flex items-center gap-2 sm:gap-2.5 overflow-x-auto no-scrollbar scroll-smooth py-0.5 flex-1"
            >
              {MARKETPLACE_CATEGORIES.map((cat) => {
                const isActive =
                  activeCategory.toLowerCase() === cat.label.toLowerCase() ||
                  activeCategory.toLowerCase() === cat.id.toLowerCase();

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategoryClick(cat)}
                    className={`px-4 sm:px-5 py-1.5 rounded-full text-xs sm:text-[13px] font-bold tracking-tight whitespace-nowrap transition-all duration-200 active:scale-95 cursor-pointer select-none ${
                      isActive
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
                        : 'text-slate-800 dark:text-gray-200 hover:bg-slate-200/70 dark:hover:bg-gray-800 font-semibold'
                    }`}
                  >
                    {isBangla ? cat.labelBn : cat.label}
                  </button>
                );
              })}
            </div>

            {/* Right Scroll Arrow Button */}
            <button
              type="button"
              onClick={() => {
                if (navbarPillsRef.current) {
                  navbarPillsRef.current.scrollBy({ left: 240, behavior: 'smooth' });
                }
              }}
              aria-label="Scroll categories right"
              className="w-7 h-7 rounded-full border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-slate-700 dark:text-gray-300 hover:text-slate-950 dark:hover:text-white hover:border-slate-300 dark:hover:border-gray-600 shadow-sm flex items-center justify-center shrink-0 transition-all active:scale-90 cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5 stroke-[2]" />
            </button>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* MOBILE RESPONSIVE DRAWER                                              */}
      {/* ===================================================================== */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 pt-4 pb-6 space-y-4 shadow-xl">
          
          {/* Mobile Modern Compound Search Input */}
          <form onSubmit={handleSearchSubmit} className="relative flex items-center w-full group">
            <div className="relative flex items-center w-full bg-slate-50 dark:bg-gray-800/80 hover:bg-slate-100/80 dark:hover:bg-gray-800 focus-within:bg-white dark:focus-within:bg-gray-900 border border-slate-200 dark:border-gray-700 focus-within:border-[#0f766e] dark:focus-within:border-teal-400 focus-within:ring-4 focus-within:ring-[#0f766e]/10 dark:focus-within:ring-teal-400/15 rounded-xl transition-all duration-200 shadow-sm">
              <div className="pl-3.5 pr-2 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#0f766e] dark:group-focus-within:text-teal-400 transition-colors">
                <Search className="w-4 h-4 stroke-[2]" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isBangla
                    ? 'মাইক্রো কাজ খুঁজুন...'
                    : 'Search micro jobs...'
                }
                className="w-full py-2.5 pr-2 text-sm bg-transparent text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 font-medium focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search input"
                  className="p-1 mr-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="submit"
                aria-label="Search"
                className="mr-1.5 px-3.5 py-1.5 bg-slate-900 hover:bg-[#0f766e] text-white text-xs font-bold rounded-lg transition-all active:scale-95 cursor-pointer flex items-center gap-1"
              >
                <span>{isBangla ? 'খুঁজুন' : 'Search'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>

          {/* Sub-navigation Links */}
          <div className="space-y-1">
            <p className="px-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              {isBangla ? 'মার্কেটপ্লেস সেকশন' : 'Marketplace Sections'}
            </p>
            {subNavItems.map((item, idx) => {
              const Icon = item.icon;

              return (
                <a
                  key={idx}
                  href={`/#${item.targetId}`}
                  onClick={(e) => handleScrollTo(e, item.targetId)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-800 dark:text-gray-200 hover:bg-slate-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
                >
                  <Icon className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <span>{item.label}</span>
                </a>
              );
            })}
          </div>

          {/* Secondary Actions */}
          <div className="pt-3 border-t border-slate-200 dark:border-gray-800 space-y-2">
            <Link
              to={
                isAuthenticated
                  ? isFreelancer
                    ? '/freelancer'
                    : '/buyer'
                  : '/login'
              }
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2 text-sm font-semibold text-teal-700 dark:text-teal-400 hover:bg-slate-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <Briefcase className="w-4 h-4 text-teal-600" />
              <span>
                {isBangla ? 'ফ্রিল্যান্সার হিসেবে কাজ করুন' : 'Freelance on MicroJob'}
              </span>
            </Link>
          </div>

          {/* Mobile Auth Actions */}
          <div className="pt-3 border-t border-slate-200 dark:border-gray-800 flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <Link
                  to={getDashboardPath()}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center px-4 py-2.5 text-sm font-bold text-white bg-slate-900 dark:bg-white dark:text-slate-900 rounded-lg shadow-sm"
                >
                  {getDashboardLabel()}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full text-center px-4 py-2 text-sm font-semibold text-rose-600 dark:text-rose-400 bg-slate-100 dark:bg-gray-800 rounded-lg"
                >
                  {isBangla ? 'লগআউট' : 'Logout'}
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center px-4 py-2.5 text-sm font-bold text-slate-800 dark:text-gray-200 border border-slate-300 dark:border-gray-700 rounded-lg"
                >
                  {isBangla ? 'সাইন ইন' : 'Sign In'}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center px-4 py-2.5 text-sm font-bold text-white bg-slate-900 dark:bg-white dark:text-slate-900 rounded-lg shadow-sm"
                >
                  {isBangla ? 'যুক্ত হোন' : 'Join'}
                </Link>
              </>
            )}
          </div>

        </div>
      )}

    </header>
  );
};
