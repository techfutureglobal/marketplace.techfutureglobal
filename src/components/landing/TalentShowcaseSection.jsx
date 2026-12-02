// ==============================================================================
// Modular Landing Page Component: Talent Showcase Section
// Interactive Expandable Goal Accordion (Modeled after Fiverr's category showcase)
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Architecture: Solid modern colors, zero gradients, FontAwesome vector icons only.
// Interaction: Hover-driven accordion expansion with smooth CSS transitions.
// All comments in 100% professional English.
// ==============================================================================

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext.jsx';

// Comprehensive dataset for Bangladesh Micro Job Marketplace categories
const CATEGORIES_DATA = [
  {
    id: 0,
    number: '01',
    title: 'Social Media Engagement',
    titleBn: 'সোশ্যাল মিডিয়া ফলো ও এনগেজমেন্ট',
    subtitle: 'Organic page follows, video watch-time, real reactions & channel joins',
    subtitleBn: 'ফেসবুক পেজ ফলো, ইউটিউব ওয়াচ টাইম ও হোয়াটসঅ্যাপ চ্যানেলে অর্গানিক ট্রাফিক',
    icon: 'fa-thumbs-up',
    pills: [
      { id: 'fb', label: 'Facebook Page Follow', labelBn: 'ফেসবুক পেজ ফলো' },
      { id: 'yt', label: 'YouTube Watch & Sub', labelBn: 'ইউটিউব ওয়াচ ও সাব' },
      { id: 'tt', label: 'TikTok Video Like', labelBn: 'টিকটক ভিডিও লাইক' },
      { id: 'wa', label: 'WhatsApp Community', labelBn: 'হোয়াটসঅ্যাপ কমিউনিটি' }
    ],
    talents: [
      {
        id: 't1',
        name: 'Sadia Afroze',
        role: 'Facebook Engagement Pro',
        rating: '5.0',
        tasksCompleted: '1,850 tasks',
        rate: '৳0.80',
        badge: 'Top Rated',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=160&auto=format&fit=crop&q=80',
        platform: 'Facebook'
      },
      {
        id: 't2',
        name: 'Tanvir Hasan',
        role: 'YouTube Video Promoter',
        rating: '4.9',
        tasksCompleted: '2,420 tasks',
        rate: '৳1.20',
        badge: 'Level 2 Seller',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=160&auto=format&fit=crop&q=80',
        platform: 'YouTube'
      },
      {
        id: 't3',
        name: 'Nusrat Jahan',
        role: 'TikTok Growth Lead',
        rating: '5.0',
        tasksCompleted: '1,920 tasks',
        rate: '৳0.95',
        badge: 'Verified Pro',
        avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=160&auto=format&fit=crop&q=80',
        platform: 'TikTok'
      }
    ]
  },
  {
    id: 1,
    number: '02',
    title: 'Store Ratings & App Reviews',
    titleBn: 'প্লে-স্টোর অ্যাপ ও গুগল ম্যাপ রিভিউ',
    subtitle: '5-star Play Store ratings, Google Maps local reviews & real user testing',
    subtitleBn: 'গুগল প্লে-স্টোর ৫★ রেটিং, গুগল ম্যাপ লোকাল গাইড রিভিউ ও মোবাইল অ্যাপ টেস্ট',
    icon: 'fa-star',
    pills: [
      { id: 'ps', label: 'Play Store 5★ Rating', labelBn: 'প্লে-স্টোর ৫★ রেটিং' },
      { id: 'mr', label: 'Google Maps Local Review', labelBn: 'গুগল ম্যাপ লোকাল রিভিউ' },
      { id: 'app', label: 'App Install & Open', labelBn: 'অ্যাপ ইনস্টল ও ওপেন' },
      { id: 'web', label: 'Website Usability Test', labelBn: 'ওয়েবসাইট টেস্ট ও রিভিউ' }
    ],
    talents: [
      {
        id: 't4',
        name: 'Kamrul Hasan',
        role: 'Play Store App Reviewer',
        rating: '5.0',
        tasksCompleted: '1,180 tasks',
        rate: '৳3.50',
        badge: 'Top Rated',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=160&auto=format&fit=crop&q=80',
        platform: 'Google Play'
      },
      {
        id: 't5',
        name: 'Farhana Khan',
        role: 'Google Maps Local Guide',
        rating: '4.9',
        tasksCompleted: '1,450 tasks',
        rate: '৳4.00',
        badge: 'Level 2 Seller',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=160&auto=format&fit=crop&q=80',
        platform: 'Google Maps'
      },
      {
        id: 't6',
        name: 'Mehedi Hasan',
        role: 'Mobile App QA Tester',
        rating: '5.0',
        tasksCompleted: '1,240 tasks',
        rate: '৳3.00',
        badge: 'Verified Pro',
        avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=160&auto=format&fit=crop&q=80',
        platform: 'App Testing'
      }
    ]
  },
  {
    id: 2,
    number: '03',
    title: 'Targeted Micro Tasks & Outreach',
    titleBn: 'টার্গেটেড মাইক্রো জব ও সাইন-আপ',
    subtitle: 'Fast user registrations, survey feedback, referral invites & telegram joins',
    subtitleBn: 'ইউজার সাইন-আপ, রেফারেল লিংক জয়েন, অনলাইন সার্ভে ও টেলিগ্রাম মেম্বার',
    icon: 'fa-bullhorn',
    pills: [
      { id: 'su', label: 'Web Sign-Up & Register', labelBn: 'ওয়েবসাইট সাইন-আপ' },
      { id: 'ref', label: 'Referral Invite Task', labelBn: 'রেফারেল লিংক জয়েন' },
      { id: 'surv', label: 'Online Survey Form', labelBn: 'অনলাইন সার্ভে পূরণ' },
      { id: 'tg', label: 'Telegram Channel Join', labelBn: 'টেলিগ্রাম চ্যানেল জয়েন' }
    ],
    talents: [
      {
        id: 't7',
        name: 'Shakib Al Mahmud',
        role: 'Micro Task Champion',
        rating: '5.0',
        tasksCompleted: '2,120 tasks',
        rate: '৳1.50',
        badge: 'Top Rated',
        avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=160&auto=format&fit=crop&q=80',
        platform: 'Registration'
      },
      {
        id: 't8',
        name: 'Ayesha Siddiqua',
        role: 'Community Outreach Lead',
        rating: '4.9',
        tasksCompleted: '1,680 tasks',
        rate: '৳1.80',
        badge: 'Level 2 Seller',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=160&auto=format&fit=crop&q=80',
        platform: 'Telegram'
      },
      {
        id: 't9',
        name: 'Rakibul Islam',
        role: 'Viral Campaign Specialist',
        rating: '5.0',
        tasksCompleted: '1,830 tasks',
        rate: '৳2.20',
        badge: 'Verified Pro',
        avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=160&auto=format&fit=crop&q=80',
        platform: 'Campaigns'
      }
    ]
  }
];

// Resilient avatar component with fallback to stylized vector initials
const TalentAvatar = ({ src, name, className }) => {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div className={`flex items-center justify-center font-bold text-teal-800 dark:text-teal-200 bg-teal-100 dark:bg-teal-900 select-none ${className}`}>
        {name ? name.charAt(0) : 'T'}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      onError={() => setHasError(true)}
      className={`object-cover select-none ${className}`}
      loading="lazy"
    />
  );
};

export const TalentShowcaseSection = () => {
  const { isBangla } = useLanguage();

  // Accordion active card state (defaults to Category 0, expanded on hover)
  const [activeCard, setActiveCard] = useState(0);

  // Active filter pill per category
  const [activePills, setActivePills] = useState({
    0: 'fb',
    1: 'ps',
    2: 'su'
  });

  // Handle filter pill selection
  const handlePillClick = (catId, pillId) => {
    setActivePills((prev) => ({
      ...prev,
      [catId]: pillId
    }));
  };

  return (
    <section
      id="business-essentials"
      class="w-full bg-white dark:bg-[#0b0f19] py-16 sm:py-20 md:py-24 border-b border-slate-200 dark:border-gray-800 transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="max-w-3xl mb-8 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300 border border-teal-300 dark:border-teal-800 text-xs font-semibold mb-3">
            <i className="fa-solid fa-layer-group text-teal-600 dark:text-teal-400"></i>
            <span>
              {isBangla ? 'মার্কেটপ্লেস টাস্ক ও ফ্রিল্যান্সার' : 'Verified Micro Tasks & Freelancers'}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
            {isBangla ? (
              <>
                বাস্তব সোশ্যাল প্রমোশন ও{' '}
                <span className="text-teal-700 dark:text-teal-400">
                  মাইক্রো টাস্ক
                </span>{' '}
                সহজে সম্পন্ন করিয়ে নিন
              </>
            ) : (
              <>
                Order real social engagement &{' '}
                <span className="text-teal-700 dark:text-teal-400">
                  targeted micro jobs
                </span>
              </>
            )}
          </h2>

          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-gray-300 leading-relaxed">
            {isBangla
              ? 'নিচের যেকোনো ক্যাটাগরিতে মাউস নিয়ে দেখুন লাইভ টাস্কের বিবরণ, BDT (৳) রেট এবং অভিজ্ঞ বাংলাদেশী কর্মীদের সাথে বিকাশ ও নগদে নিরাপদ পেমেন্ট।'
              : 'Hover over each category below to preview active marketplace tasks, starting rates in BDT (৳), and top-rated Bangladeshi workers ready to deliver fast results.'}
          </p>
        </div>

        {/* ----------------------------------------------------------------- */}
        {/* Fiverr-Style Interactive Expandable Goal Accordion (Hover-Triggered) */}
        {/* ----------------------------------------------------------------- */}
        <div className="flex flex-col lg:flex-row gap-5 items-stretch min-h-[450px] lg:h-[450px]">
          {CATEGORIES_DATA.map((cat, idx) => {
            const isActive = activeCard === idx;
            const currentPill = activePills[idx] || cat.pills[0].id;

            if (isActive) {
              // =============================================================
              // ACTIVE EXPANDED ACCORDION CARD (flex-[2.8] width)
              // =============================================================
              return (
                <div
                  key={cat.id}
                  className="lg:flex-[2.8] min-w-0 w-full h-full bg-white dark:bg-gray-900 border-2 border-teal-600 dark:border-teal-500 rounded-xl p-5 sm:p-6 shadow-lg transition-[flex] duration-500 ease-in-out flex flex-col justify-between overflow-hidden"
                >
                  <div className="overflow-hidden">
                    {/* Header: Number, Icon, Title and Subtitle */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-gray-800">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 flex items-center justify-center text-teal-700 dark:text-teal-400 shrink-0">
                          <i className={`fa-solid ${cat.icon} text-sm`}></i>
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-teal-700 dark:text-teal-400 uppercase tracking-wider">
                              {cat.number}
                            </span>
                            <span className="text-slate-300 dark:text-gray-700">•</span>
                            <span className="text-xs font-semibold text-slate-500 dark:text-gray-400">
                              {isBangla ? 'সক্রিয় ক্যাটাগরি' : 'Active Category'}
                            </span>
                          </div>
                          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-tight">
                            {isBangla ? cat.titleBn : cat.title}
                          </h3>
                        </div>
                      </div>

                      <div className="hidden sm:flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 rounded border border-emerald-200 dark:border-emerald-800/60 shrink-0">
                        <i className="fa-solid fa-circle-check text-xs"></i>
                        <span>{isBangla ? 'ভেরিফাইড টাস্ক' : 'Verified Tasks'}</span>
                      </div>
                    </div>

                    {/* Filter Pills with Horizontal Scrollable Track */}
                    <div className="py-2.5">
                      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                        {cat.pills.map((pill) => {
                          const isPillActive = currentPill === pill.id;
                          return (
                            <button
                              key={pill.id}
                              type="button"
                              onClick={() => handlePillClick(idx, pill.id)}
                              className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer shrink-0 border ${isPillActive
                                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-slate-900 dark:border-white shadow-sm'
                                : 'bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300 hover:bg-slate-200 dark:hover:bg-gray-700 border-slate-200 dark:border-gray-700'
                                }`}
                            >
                              {isBangla ? pill.labelBn : pill.label}
                            </button>
                          );
                        })}

                        <Link
                          to="/jobs"
                          title="View all task filters"
                          aria-label="View all task filters"
                          className="w-6 h-6 rounded-full bg-slate-100 dark:bg-gray-800 hover:bg-teal-50 dark:hover:bg-teal-950 border border-slate-200 dark:border-gray-700 text-slate-600 dark:text-gray-300 hover:text-teal-700 dark:hover:text-teal-400 flex items-center justify-center shrink-0 transition-colors ml-1"
                        >
                          <i className="fa-solid fa-chevron-right text-[10px]"></i>
                        </Link>
                      </div>
                    </div>

                    {/* Grid of 3 Talent / Task Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-1">
                      {cat.talents.map((worker) => (
                        <div
                          key={worker.id}
                          className="bg-slate-50 dark:bg-gray-800/70 border border-slate-200 dark:border-gray-700 rounded-lg p-3 sm:p-3.5 flex flex-col justify-between hover:border-teal-500 dark:hover:border-teal-500 transition-colors shadow-sm"
                        >
                          <div>
                            {/* Worker Header: Avatar, Name & Status */}
                            <div className="flex items-center gap-2.5 mb-2.5">
                              <div className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-white dark:border-gray-900 shadow-sm shrink-0">
                                <TalentAvatar
                                  src={worker.avatar}
                                  name={worker.name}
                                  className="w-full h-full object-cover"
                                />
                                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border border-white dark:border-gray-900"></span>
                              </div>

                              <div className="min-w-0">
                                <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate leading-tight">
                                  {worker.name}
                                </h4>
                                <span className="text-[10px] sm:text-[11px] text-teal-700 dark:text-teal-400 font-semibold truncate block mt-0.5">
                                  {worker.role}
                                </span>
                              </div>
                            </div>

                            {/* Rating and Verification Badge */}
                            <div className="space-y-1.5 pt-1 border-t border-slate-200/60 dark:border-gray-700/60 text-xs">
                              <div className="flex items-center justify-between">
                                <span className="text-slate-500 dark:text-gray-400 text-[10px] sm:text-[11px]">
                                  {isBangla ? 'রেটিং ও রিভিউ' : 'Performance'}
                                </span>
                                <div className="flex items-center gap-1 font-bold text-slate-800 dark:text-gray-200">
                                  <i className="fa-solid fa-star text-amber-500 text-[11px]"></i>
                                  <span className="text-xs">{worker.rating}</span>
                                  <span className="text-slate-400 dark:text-gray-500 font-normal text-[10px]">
                                    ({worker.tasksCompleted})
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center justify-between">
                                <span className="text-slate-500 dark:text-gray-400 text-[10px] sm:text-[11px]">
                                  {isBangla ? 'স্ট্যাটাস' : 'Status'}
                                </span>
                                <span className="inline-flex items-center gap-1 text-[9px] sm:text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/70 px-1.5 py-0.5 rounded">
                                  <i className="fa-solid fa-circle-check text-[9px]"></i>
                                  <span>{worker.badge}</span>
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Rate & Quick Action */}
                          < div className="mt-3 pt-2.5 border-t border-slate-200/80 dark:border-gray-700/80 flex items-center justify-between" >
                            <div>
                              <span className="text-[9px] sm:text-[10px] text-slate-500 dark:text-gray-400 block uppercase tracking-wider font-semibold">
                                {isBangla ? 'শুরুর রেট' : 'Starting From'}
                              </span>
                              <span className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                                {worker.rate}
                                <span className="text-[10px] font-normal text-slate-500 dark:text-gray-400">
                                  {' '}/ {isBangla ? 'কাজ' : 'task'}
                                </span>
                              </span>
                            </div>

                            <Link
                              to="/jobs"
                              className="px-2.5 py-1 rounded bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition-colors flex items-center gap-1 shadow-sm"
                            >
                              <span>{isBangla ? 'অর্ডার' : 'Hire'}</span>
                              <i className="fa-solid fa-chevron-right text-[9px]"></i>
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Bottom Footer Action Link */}
                  <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0">
                    <p className="text-[11px] text-slate-500 dark:text-gray-400 truncate">
                      {isBangla
                        ? 'বিকাশ, নগদ ও রকেটে দ্রুত উইথড্রয়াল। স্ক্রিনশট প্রুফ ভেরিফিকেশন ছাড়া ফান্ড রিলিজ হয় না।'
                        : 'bKash, Nagad & Rocket instant payouts. Anti-cheat screenshots verified before wallet release.'}
                    </p>

                    <Link
                      to="/jobs"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-300 transition-colors group shrink-0"
                    >
                      <span>
                        {isBangla ? 'সকল সার্ভিস ও ফ্রিল্যান্সার দেখুন' : 'Explore all services & talent'}
                      </span>
                      <i className="fa-solid fa-arrow-right text-[11px] transition-transform duration-200 group-hover:translate-x-1"></i>
                    </Link>
                  </div>
                </div>
              );
            }

            // ===============================================================
            // COLLAPSED ACCORDION CARD (flex-1 width, expands on hover / tap)
            // ===============================================================
            return (
              <div
                key={cat.id}
                onMouseEnter={() => setActiveCard(idx)}
                onClick={() => setActiveCard(idx)}
                className="lg:flex-1 min-w-0 w-full h-full bg-white dark:bg-gray-900 hover:bg-slate-50 dark:hover:bg-gray-850 border border-slate-200 dark:border-gray-800 rounded-xl p-5 sm:p-6 transition-[flex] duration-500 ease-in-out cursor-pointer flex flex-col justify-between group overflow-hidden shadow-sm"
              >
                <div>
                  {/* Top Bar: Number & Chevron / Hover Prompt */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400 dark:text-gray-500 uppercase tracking-wider">
                      {cat.number}
                    </span>
                    <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-gray-800 group-hover:bg-teal-700 group-hover:text-white text-slate-600 dark:text-gray-300 flex items-center justify-center text-xs transition-colors">
                      <i className="fa-solid fa-arrow-right text-[11px] lg:rotate-0"></i>
                    </div>
                  </div>

                  {/* Icon & Category Information */}
                  <div className="mt-6 space-y-3">
                    <div className="w-12 h-12 rounded-lg bg-teal-50 dark:bg-teal-950/40 border border-teal-200/80 dark:border-teal-800/80 flex items-center justify-center text-teal-700 dark:text-teal-400 text-lg group-hover:scale-105 transition-transform">
                      <i className={`fa-solid ${cat.icon}`}></i>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
                      {isBangla ? cat.titleBn : cat.title}
                    </h3>

                    <p className="text-xs text-slate-500 dark:text-gray-400 leading-relaxed line-clamp-3">
                      {isBangla ? cat.subtitleBn : cat.subtitle}
                    </p>
                  </div>
                </div>

                {/* Collapsed Bottom Indicator (Hover to expand) */}
                <div className="mt-8 pt-4 border-t border-slate-100 dark:border-gray-800 flex items-center justify-between text-xs text-teal-700 dark:text-teal-400 font-semibold">
                  <span>{isBangla ? 'মাউস নিয়ে দেখুন' : 'Hover to expand'}</span>
                  <i className="fa-solid fa-chevron-right text-[10px] group-hover:translate-x-1 transition-transform"></i>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
