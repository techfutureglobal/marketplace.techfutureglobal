// ==============================================================================
// Modular Landing Page Component: Hero Section
// Style Inspiration: Workoo Freelancer-4 (Modern 2-Column Orbit Layout)
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Architecture: Solid modern colors, zero gradients, vector icons only.
// All comments in 100% professional English.
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext.jsx';
import {
  Search,
  Layers,
  CheckCircle2,
  ShieldCheck,
  Star,
  Check,
  ArrowRight
} from 'lucide-react';

// Top verified freelancer nodes distributed across the interactive orbital network
const ORBIT_FREELANCERS = [
  {
    id: 'f1',
    name: 'Sadia A.',
    specialty: 'FB Specialist',
    rating: '4.9',
    jobs: '180+',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=140&auto=format&fit=crop&q=80',
    // 0 deg (East / Right)
    x: '91%',
    y: '50%'
  },
  {
    id: 'f2',
    name: 'Rafiqul I.',
    specialty: 'YT Promoter',
    rating: '5.0',
    jobs: '310+',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=140&auto=format&fit=crop&q=80',
    // 60 deg (South-East)
    x: '71%',
    y: '86%'
  },
  {
    id: 'f3',
    name: 'Nusrat J.',
    specialty: 'TikTok Creator',
    rating: '4.8',
    jobs: '140+',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=140&auto=format&fit=crop&q=80',
    // 120 deg (South-West)
    x: '29%',
    y: '86%'
  },
  {
    id: 'f4',
    name: 'Kamrul H.',
    specialty: 'Micro Tasker',
    rating: '4.9',
    jobs: '250+',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=140&auto=format&fit=crop&q=80',
    // 180 deg (West / Left)
    x: '9%',
    y: '50%'
  },
  {
    id: 'f5',
    name: 'Farhana K.',
    specialty: 'Telegram Growth',
    rating: '5.0',
    jobs: '195+',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=140&auto=format&fit=crop&q=80',
    // 240 deg (North-West)
    x: '29%',
    y: '14%'
  },
  {
    id: 'f6',
    name: 'Mehedi H.',
    specialty: 'Review Expert',
    rating: '4.9',
    jobs: '215+',
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=140&auto=format&fit=crop&q=80',
    // 300 deg (North-East)
    x: '71%',
    y: '14%'
  }
];

// Rotating Central Hero Freelancer profiles (continuously changing)
const ROTATING_CENTER_HEROES = [
  {
    id: 'c1',
    name: 'Tanvir Hasan',
    badge: 'Top Rated Elite',
    specialty: 'Social Growth Pro',
    rating: '5.0',
    jobsCompleted: '480+ completed',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'
  },
  {
    id: 'c2',
    name: 'Ayesha Rahman',
    badge: 'Super Seller',
    specialty: 'YouTube Specialist',
    rating: '5.0',
    jobsCompleted: '620+ completed',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80'
  },
  {
    id: 'c3',
    name: 'Shakib Mahmud',
    badge: 'Level 2 Seller',
    specialty: 'Micro Task Champion',
    rating: '4.9',
    jobsCompleted: '390+ completed',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80'
  },
  {
    id: 'c4',
    name: 'Fatima Zohra',
    badge: 'Top Performer',
    specialty: 'Facebook Engagement',
    rating: '5.0',
    jobsCompleted: '510+ completed',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&auto=format&fit=crop&q=80'
  },
  {
    id: 'c5',
    name: 'Mahbubur Rahman',
    badge: 'Rising Talent',
    specialty: 'Telegram Growth Lead',
    rating: '4.9',
    jobsCompleted: '340+ completed',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&auto=format&fit=crop&q=80'
  }
];

// Resilient avatar component with fallback to styled vector initials
const NodeAvatar = ({ src, name, className }) => {
  const [loadFailed, setLoadFailed] = useState(false);

  if (loadFailed || !src) {
    return (
      <div className={`flex items-center justify-center font-bold text-teal-800 dark:text-teal-200 bg-teal-100 dark:bg-teal-900 select-none ${className}`}>
        {name ? name.charAt(0) : 'U'}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      onError={() => setLoadFailed(true)}
      className={`object-cover select-none ${className}`}
      loading="lazy"
    />
  );
};

export const HeroSection = () => {
  const { isBangla } = useLanguage();
  const navigate = useNavigate();

  const [keyword, setKeyword] = useState('');
  const [platform, setPlatform] = useState('all');

  // Rotating Central Hero index and smooth fade transition state
  const [centerHeroIndex, setCenterHeroIndex] = useState(0);
  const [isCenterFading, setIsCenterFading] = useState(false);

  // Continuously rotate central hero freelancer profiles every 3.5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setIsCenterFading(true);
      setTimeout(() => {
        setCenterHeroIndex((prev) => (prev + 1) % ROTATING_CENTER_HEROES.length);
        setIsCenterFading(false);
      }, 250);
    }, 3500);

    return () => clearInterval(timer);
  }, []);

  const currentCenterHero = ROTATING_CENTER_HEROES[centerHeroIndex];

  // Handle integrated search submission
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const queryParams = new URLSearchParams();
    if (keyword.trim()) {
      queryParams.set('q', keyword.trim());
    }
    if (platform && platform !== 'all') {
      queryParams.set('platform', platform);
    }
    navigate(`/jobs?${queryParams.toString()}`);
  };

  // Handle quick filter tag click
  const handleTagClick = (tag) => {
    setKeyword(tag);
    navigate(`/jobs?q=${encodeURIComponent(tag)}`);
  };

  // Popular search tags for Bangladesh micro task ecosystem
  const popularTags = [
    'Facebook Like',
    'YouTube Sub',
    'TikTok Follow',
    'Telegram Join',
    'App Review'
  ];

  // Trust checklist features
  const trustChecklist = isBangla
    ? [
      'যেকোনো বাজেটের জন্য উপযুক্ত',
      'দ্রুত ও মানসম্মত কাজ সম্পন্ন',
      'নিরাপদ পেমেন্ট (বিকাশ/নগদ/রকেট)',
      '২৪/৭ সার্বক্ষণিক কাস্টমার সাপোর্ট'
    ]
    : [
      'Perfect for every budget',
      'Quality work done fast',
      'Secure payments (bKash/Nagad/Rocket)',
      '24/7 dedicated support'
    ];

  return (
    <section className="relative w-full bg-slate-50 dark:bg-[#0b0f19] pt-10 pb-12 sm:pt-12 sm:pb-14 md:pt-14 md:pb-16 lg:pt-16 lg:pb-20 min-h-[62vh] lg:min-h-[70vh] flex items-center border-b border-slate-200 dark:border-gray-800 transition-colors overflow-hidden">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-2 sm:py-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">

          {/* ================================================================= */}
          {/* COLUMN 1: LEFT CONTENT & INTEGRATED SEARCH SECTION */}
          {/* ================================================================= */}
          <div className="w-full lg:col-span-7 space-y-5 md:space-y-6">

            {/* Solid Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300 border border-teal-300 dark:border-teal-800 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
              <span>
                {isBangla
                  ? 'বাংলাদেশের শীর্ষস্থানীয় সোশ্যাল মাইক্রো জব প্ল্যাটফর্ম'
                  : 'Premier Social Promotion & Micro Job Marketplace'}
              </span>
            </div>

            {/* Catchy Bold Headline */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[44px] xl:text-[50px] font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.18]">
              {isBangla ? (
                <>
                  আপনার মাইক্রো কাজের জন্য{' '}
                  <span className="text-teal-700 dark:text-teal-400">
                    সেরা ফ্রিল্যান্সার
                  </span>{' '}
                  খুঁজুন ও সহজে নিয়োগ দিন
                </>
              ) : (
                <>
                  Find and hire{' '}
                  <span className="text-teal-700 dark:text-teal-400">
                    top freelancers
                  </span>{' '}
                  that perfectly fit your micro jobs
                </>
              )}
            </h1>

            {/* Sub-heading / Description */}
            <p className="text-base sm:text-lg text-slate-600 dark:text-gray-300 leading-relaxed max-w-2xl">
              {isBangla
                ? 'হাজারো ভেরিফাইড বাংলাদেশী ফ্রিল্যান্সারের সাথে সরাসরি যুক্ত হোন। ফেসবুক, ইউটিউব, টিকটক ও হোয়াটসঅ্যাপের সোশ্যাল প্রমোশন করিয়ে নিন বিকাশ, নগদ ও রকেটে দ্রুত এবং নির্ভরযোগ্য পেমেন্টে।'
                : 'Connect directly with thousands of verified Bangladeshi digital earners. Boost engagement on Facebook, YouTube, TikTok, and WhatsApp with instant bKash, Nagad & Rocket payouts.'}
            </p>

            {/* Integrated Search & Filter Card (Workoo Style) */}
            <div id="hero-search-box" className="bg-white dark:bg-gray-900 border border-slate-300 dark:border-gray-700 rounded-lg p-2.5 sm:p-3 shadow-md">
              <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-2.5">

                {/* Search Keyword Input */}
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <input
                    type="text"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder={
                      isBangla
                        ? 'কাজের ধরন লিখুন (যেমন: পেজ লাইক, সাবস্ক্রাইব)...'
                        : 'Search micro jobs (e.g. Facebook Like, YouTube Sub)...'
                    }
                    className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm rounded bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-teal-600 transition-colors"
                  />
                </div>

                {/* Platform / Category Select */}
                <div className="relative w-full sm:w-44">
                  <Layers className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <select
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                    aria-label={isBangla ? 'প্ল্যাটফর্ম নির্বাচন করুন' : 'Select Social Platform'}
                    className="w-full pl-9 pr-7 py-2.5 text-xs sm:text-sm rounded bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 text-slate-900 dark:text-white focus:outline-none focus:border-teal-600 transition-colors cursor-pointer appearance-none"
                  >
                    <option value="all">{isBangla ? 'সব প্ল্যাটফর্ম' : 'All Platforms'}</option>
                    <option value="facebook">Facebook</option>
                    <option value="youtube">YouTube</option>
                    <option value="tiktok">TikTok</option>
                    <option value="telegram">Telegram</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="instagram">Instagram</option>
                  </select>
                </div>

                {/* Solid Action Search Button */}
                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-2.5 bg-teal-700 hover:bg-teal-800 text-white font-semibold text-xs sm:text-sm rounded transition-colors flex items-center justify-center gap-2 shrink-0 cursor-pointer shadow-sm"
                >
                  <Search className="w-4 h-4" />
                  <span>{isBangla ? 'খুঁজুন' : 'Search'}</span>
                </button>
              </form>

              {/* Popular Search Tag Pills */}
              <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-gray-800 flex flex-wrap items-center gap-1.5 text-xs">
                <span className="font-semibold text-slate-500 dark:text-gray-400 mr-1 text-[11px]">
                  {isBangla ? 'জনপ্রিয়:' : 'Popular:'}
                </span>
                {popularTags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleTagClick(tag)}
                    className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 dark:bg-gray-800 hover:bg-teal-50 dark:hover:bg-teal-950 text-slate-700 dark:text-gray-300 hover:text-teal-700 dark:hover:text-teal-400 border border-slate-200 dark:border-gray-700 transition-colors cursor-pointer"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Trust Badges / 4-Feature Checklist (Workoo Checklist Anatomy) */}
            <div className="pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 text-xs sm:text-sm font-medium text-slate-700 dark:text-gray-300">
                {trustChecklist.map((feature, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* ================================================================= */}
          {/* COLUMN 2: RIGHT INTERACTIVE ORBIT / NETWORK GRAPHIC */}
          {/* ================================================================= */}
          <div className="hidden md:flex lg:col-span-5 justify-center items-center">

            {/* Circular Orbit Graphic Wrapper (Hidden on mobile, scaled compact on tablet, full size on desktop) */}
            <div className="relative md:w-[340px] md:h-[340px] lg:w-[460px] lg:h-[460px] xl:w-[490px] xl:h-[490px] flex items-center justify-center select-none">

              {/* Outer Concentric Orbit Ring (Dashed border path) */}
              <div className="absolute w-[84%] h-[84%] rounded-full border border-dashed border-slate-300 dark:border-gray-700 pointer-events-none" />

              {/* Middle Concentric Orbit Ring (Solid subtle border) */}
              <div className="absolute w-[60%] h-[60%] rounded-full border border-slate-200 dark:border-gray-800 pointer-events-none" />

              {/* Inner Halo Ring around Center Hero Avatar */}
              <div className="absolute w-[40%] h-[40%] rounded-full border border-teal-200 dark:border-teal-900 bg-teal-50/50 dark:bg-teal-950/20 pointer-events-none" />

              {/* ------------------------------------------------------------- */}
              {/* Center Hero Node (Top Freelancer Anchor - Continuously Rotating) */}
              {/* ------------------------------------------------------------- */}
              <div className={`relative z-20 flex flex-col items-center transition-all duration-300 transform ${isCenterFading ? 'opacity-40 scale-95' : 'opacity-100 scale-100'}`}>

                {/* Center Avatar Circle (Compact on Tablet, Enlarged on Desktop) */}
                <div className="relative md:w-20 md:h-20 lg:w-24 lg:h-24 xl:w-26 xl:h-26 rounded-full border-4 border-white dark:border-gray-900 shadow-xl overflow-hidden bg-slate-200 dark:bg-gray-800 transition-all duration-300">
                  <NodeAvatar
                    src={currentCenterHero.avatar}
                    name={currentCenterHero.name}
                    className="w-full h-full object-cover transition-opacity duration-300"
                  />
                </div>

                {/* Floating Profile Badge */}
                <div className="mt-2 px-3 py-1 lg:px-3.5 lg:py-1.5 rounded-md bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-700 shadow-md text-center whitespace-nowrap transition-all duration-300">
                  <div className="flex items-center justify-center gap-1.5">
                    <span className="text-xs lg:text-sm font-bold text-slate-900 dark:text-white">
                      {currentCenterHero.name}
                    </span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                  </div>
                  <div className="flex items-center justify-center gap-1.5 text-[10px] lg:text-xs text-slate-500 dark:text-gray-400 mt-0.5">
                    <span className="text-teal-700 dark:text-teal-400 font-semibold">
                      {currentCenterHero.badge}
                    </span>
                  </div>
                </div>
              </div>

              {/* ------------------------------------------------------------- */}
              {/* 6 Peripheral Orbit Freelancer Nodes (Compact on Tablet, Full on Desktop) */}
              {/* ------------------------------------------------------------- */}
              {ORBIT_FREELANCERS.map((node) => (
                <div
                  key={node.id}
                  style={{ left: node.x, top: node.y }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-10 group transition-transform duration-200 hover:scale-110"
                >
                  <div className="flex flex-col items-center">

                    {/* Peripheral Avatar with Verified Tick */}
                    <div className="relative md:w-11 md:h-11 lg:w-14 lg:h-14 xl:w-15 xl:h-15 rounded-full border-2 sm:border-[3px] border-white dark:border-gray-800 shadow-md overflow-hidden bg-white dark:bg-gray-900 group-hover:border-teal-600 transition-colors">
                      <NodeAvatar
                        src={node.avatar}
                        name={node.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Compact Name & Specialty Pill */}
                    <div className="mt-1 px-1.5 py-0.5 lg:px-2 rounded bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 shadow-sm text-center whitespace-nowrap pointer-events-none">
                      <p className="text-[10px] lg:text-xs font-semibold text-slate-800 dark:text-gray-200 leading-tight">
                        {node.name}
                      </p>
                      <div className="flex items-center justify-center gap-1 text-[8px] lg:text-[10px] text-slate-500 dark:text-gray-400">
                        <span className="text-teal-700 dark:text-teal-400 font-medium">
                          {node.specialty}
                        </span>
                      </div>
                    </div>

                  </div>
                </div>
              ))}

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
