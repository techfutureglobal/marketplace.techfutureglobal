// ==============================================================================
// Language Localization Context (BN / EN Switcher - English as Default)
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Note: Admin Panel remains 100% in English regardless of selected language.
// ==============================================================================

import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

export const DICTIONARY = {
  en: {
    // Navigation
    nav_home: 'Home',
    nav_jobs: 'Micro Jobs',
    nav_rates: 'Pricing Rates',
    nav_how_it_works: 'How It Works',
    nav_login: 'Sign In',
    nav_register: 'Create Account',
    nav_buyer_dashboard: 'Buyer Dashboard',
    nav_freelancer_dashboard: 'Freelancer Dashboard',
    nav_admin_panel: 'Admin Panel',
    nav_logout: 'Logout',

    // Hero Section
    hero_badge: 'The Premier Social Promotion Marketplace in Bangladesh',
    hero_title_part1: 'Accelerate Your Brand &',
    hero_title_part2: 'Earn Daily with Real Micro Tasks',
    hero_subtitle: 'Connect directly with thousands of verified Bangladeshi freelancers. Boost engagement on Facebook, YouTube, TikTok, and WhatsApp with instant bKash & Nagad payments.',
    hero_cta_order: 'Order Promotion',
    hero_cta_earn: 'Start Earning ৳',
    hero_guarantee: 'Instant Payouts via bKash, Nagad, Rocket & Upay',

    // Stats Section
    stat_tasks_done: 'Tasks Completed',
    stat_active_freelancers: 'Active Freelancers',
    stat_total_payouts: 'Total Paid Out (BDT)',
    stat_satisfaction_rate: 'Client Satisfaction',

    // How It Works
    how_title: 'How MicroJob BD Works',
    how_subtitle: 'A transparent 3-step engine engineered for buyers looking for results and freelancers looking to earn.',
    how_buyer_step1_title: '1. Choose Platform & Task',
    how_buyer_step1_desc: 'Select Facebook, YouTube, TikTok or WhatsApp and customize quantity.',
    how_buyer_step2_title: '2. Pay via Mobile Banking',
    how_buyer_step2_desc: 'Send payment directly via bKash, Nagad, Rocket, or Upay.',
    how_buyer_step3_title: '3. Track Realtime Results',
    how_buyer_step3_desc: 'Watch real freelancers complete your engagement tasks with live progress tracking.',
    how_freelancer_step1_title: '1. Browse Active Jobs',
    how_freelancer_step1_desc: 'Pick micro tasks matching your social media profiles.',
    how_freelancer_step2_title: '2. Submit Proof',
    how_freelancer_step2_desc: 'Perform the action and submit a quick screenshot or text proof.',
    how_freelancer_step3_title: '3. Withdraw BDT ৳',
    how_freelancer_step3_desc: 'Enjoy fast cashouts directly to your bKash or Nagad wallet.',

    // Live Tasks
    live_tasks_title: 'Active Micro Jobs on Marketplace',
    live_tasks_subtitle: 'Claim available slots and earn BDT reward upon proof verification.',
    btn_claim_task: 'Claim Job',
    btn_submit_proof: 'Submit Proof',
    badge_remaining: 'Remaining',
    badge_reward: 'Reward',

    // Rate Calculator
    calc_title: 'Instant Rate Calculator',
    calc_subtitle: 'Transparent pricing with no hidden charges. Calculate total campaign cost in real time.',
    calc_select_platform: 'Select Platform',
    calc_select_task: 'Task Type',
    calc_enter_quantity: 'Quantity',
    calc_estimated_cost: 'Estimated Total Cost',
    calc_freelancer_earning: 'Freelancer Reward per Task',
    calc_btn_order: 'Proceed to Order',

    // Testimonials
    testimonials_title: 'Trusted by Businesses & Freelancers',
    testimonials_subtitle: 'Real experiences from buyers and digital earners across Bangladesh.',

    // FAQ
    faq_title: 'Frequently Asked Questions',
    faq_subtitle: 'Everything you need to know about ordering promotions and earning on MicroJob BD.',

    // CTA
    cta_title: 'Ready to Expand Your Reach or Start Earning Today?',
    cta_subtitle: 'Join over 15,000+ active users across Bangladesh. Sign up takes less than 60 seconds.',
    cta_btn_buyer: 'Create Buyer Account',
    cta_btn_freelancer: 'Register as Freelancer (Get ৳100 Bonus)',

    // Common Footer
    footer_tagline: 'Leading Social Media Promotion & Micro Job Marketplace in Bangladesh.',
    footer_quick_links: 'Platform Links',
    footer_legal: 'Legal & Compliance',
    footer_payment_notice: 'Official Payment Partners',
    footer_copyright: 'All rights reserved.',
    footer_terms: 'Terms of Service',
    footer_privacy: 'Privacy Policy',
    footer_refund: 'Refund Policy',
    footer_freelancer_agreement: 'Freelancer Agreement',
    footer_buyer_agreement: 'Buyer Agreement',
    footer_cookie: 'Cookie Policy'
  },
  bn: {
    // Navigation
    nav_home: 'হোম',
    nav_jobs: 'মাইক্রো জবস',
    nav_rates: 'রেট ও মূল্যতালিকা',
    nav_how_it_works: 'কাজের নিয়ম',
    nav_login: 'লগইন',
    nav_register: 'অ্যাকাউন্ট খুলুন',
    nav_buyer_dashboard: 'বায়ার ড্যাশবোর্ড',
    nav_freelancer_dashboard: 'ফ্রিল্যান্সার ড্যাশবোর্ড',
    nav_admin_panel: 'অ্যাডমিন প্যানেল',
    nav_logout: 'লগআউট',

    // Hero Section
    hero_badge: 'বাংলাদেশের শীর্ষস্থানীয় সোশ্যাল মিডিয়া প্রমোশন মার্কেটপ্লেস',
    hero_title_part1: 'আপনার ব্র্যান্ড দ্রুত বাড়ান এবং',
    hero_title_part2: 'রিয়েল মাইক্রো টাস্ক সম্পন্ন করে প্রতিদিন আয় করুন',
    hero_subtitle: 'হাজারো ভেরিফাইড বাংলাদেশী ফ্রিল্যান্সারদের সাথে সরাসরি যুক্ত হোন। ফেসবুক, ইউটিউব, টিকটক এবং হোয়াটসঅ্যাপে অর্গানিক এনগেজমেন্ট বাড়ান বিকাশ ও নগদে নির্ভরযোগ্য পেমেন্টে।',
    hero_cta_order: 'প্রমোশন অর্ডার করুন',
    hero_cta_earn: 'টাকা আয় শুরু করুন ৳',
    hero_guarantee: 'বিকাশ, নগদ, রকেট ও উপায়-এ তাৎক্ষণিক উইথড্রয়াল',

    // Stats Section
    stat_tasks_done: 'সম্পন্ন হওয়া কাজ',
    stat_active_freelancers: 'সক্রিয় ফ্রিল্যান্সার',
    stat_total_payouts: 'মোট পেইড অ্যামাউন্ট (৳)',
    stat_satisfaction_rate: 'গ্রাহক সন্তুষ্টি হার',

    // How It Works
    how_title: 'আমাদের প্ল্যাটফর্ম যেভাবে কাজ করে',
    how_subtitle: 'বায়ারদের নিশ্চিত ফলাফল ও ফ্রিল্যান্সারদের নির্ভরযোগ্য আয়ের জন্য ৩-ধাপের স্বচ্ছ সিস্টেম।',
    how_buyer_step1_title: '১. প্ল্যাটফর্ম ও কাজ নির্বাচন',
    how_buyer_step1_desc: 'ফেসবুক, ইউটিউব, টিকটক বা হোয়াটসঅ্যাপ সিলেক্ট করে পরিমাণ নির্ধারণ করুন।',
    how_buyer_step2_title: '২. মোবাইল ব্যাংকিংয়ে পেমেন্ট',
    how_buyer_step2_desc: 'বিকাশ, নগদ, রকেট বা উপায়ের মাধ্যমে সহজে পেমেন্ট সম্পন্ন করুন।',
    how_buyer_step3_title: '৩. লাইভ অগ্রগতি দেখুন',
    how_buyer_step3_desc: 'রিয়েল ফ্রিল্যান্সাররা আপনার টাস্ক সম্পন্ন করছে তা লাইভ প্রোগ্রেস বারে ট্র্যাক করুন।',
    how_freelancer_step1_title: '১. জব বোর্ড থেকে কাজ নিন',
    how_freelancer_step1_desc: 'আপনার পছন্দের সোশ্যাল প্ল্যাটফর্ম অনুযায়ী মাইক্রো জব ক্লেইম করুন।',
    how_freelancer_step2_title: '২. প্রুফ জমা দিন',
    how_freelancer_step2_desc: 'কাজটি সম্পন্ন করে স্ক্রিনশট বা টেক্সট প্রুফ সাবমিট করুন।',
    how_freelancer_step3_title: '৩. টাকা উইথড্র করুন ৳',
    how_freelancer_step3_desc: 'প্রুফ অ্যাপ্রুভ হতেই আপনার বিকাশ বা নগদে সরাসরি টাকা ক্যাশআউট করুন।',

    // Live Tasks
    live_tasks_title: 'চলমান মাইক্রো জবস সমূহ',
    live_tasks_subtitle: 'স্লট ক্লেইম করে কাজ শেষ করুন এবং রিওয়ার্ড অর্জন করুন।',
    btn_claim_task: 'কাজটি নিন',
    btn_submit_proof: 'প্রুফ দিন',
    badge_remaining: 'অবশিষ্ট স্লট',
    badge_reward: 'রিওয়ার্ড',

    // Rate Calculator
    calc_title: 'তাৎক্ষণিক রেট ক্যালকুলেটর',
    calc_subtitle: 'কোনো গোপন চার্জ নেই। সম্পূর্ণ স্বচ্ছভাবে ক্যাম্পেইনের সম্ভাব্য খরচ হিসাব করুন।',
    calc_select_platform: 'প্ল্যাটফর্ম বেছে নিন',
    calc_select_task: 'কাজের ধরন',
    calc_enter_quantity: 'পরিমাণ',
    calc_estimated_cost: 'মোট সম্ভাব্য খরচ',
    calc_freelancer_earning: 'প্রতি কাজে ফ্রিল্যান্সার পাবে',
    calc_btn_order: 'অর্ডার করতে এগিয়ে যান',

    // Testimonials
    testimonials_title: 'সফল ক্লায়েন্ট ও ফ্রিল্যান্সারদের মতামত',
    testimonials_subtitle: 'বাংলাদেশের বায়ার এবং আয়ের সাথে যুক্ত ব্যবহারকারীদের বাস্তব অভিজ্ঞতা।',

    // FAQ
    faq_title: 'সাধারণ জিজ্ঞাসা (FAQ)',
    faq_subtitle: 'প্রমোশন অর্ডার ও ফ্রিল্যান্সিং আয়ের সমস্ত খুঁটিনাটি তথ্য।',

    // CTA
    cta_title: 'আপনার ব্র্যান্ডের প্রচার বাড়াতে বা কাজ শুরু করতে প্রস্তুত?',
    cta_subtitle: '১৫,০০০+ এর বেশি সক্রিয় ইউজারদের সাথে যুক্ত হোন। অ্যাকাউন্ট খুলতে সময় লাগবে ১ মিনিটেরও কম।',
    cta_btn_buyer: 'বায়ার অ্যাকাউন্ট খুলুন',
    cta_btn_freelancer: 'ফ্রিল্যান্সার রেজিস্ট্রেশন (৳১০০ বোনাস পান)',

    // Common Footer
    footer_tagline: 'বাংলাদেশের এক নম্বর সোশ্যাল মিডিয়া প্রমোশন ও মাইক্রো জব মার্কেটপ্লেস।',
    footer_quick_links: 'প্রয়োজনীয় লিংক',
    footer_legal: 'আইনি শর্তাবলী',
    footer_payment_notice: 'অফিসিয়াল পেমেন্ট মেথড',
    footer_copyright: 'সর্বস্বত্ব সংরক্ষিত।',
    footer_terms: 'ব্যবহারের শর্তাবলী',
    footer_privacy: 'গোপনীয়তা নীতি',
    footer_refund: 'রিফান্ড পলিসি',
    footer_freelancer_agreement: 'ফ্রিল্যান্সার চুক্তি',
    footer_buyer_agreement: 'বায়ার চুক্তি',
    footer_cookie: 'কুকি পলিসি'
  }
};

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(() => {
    return localStorage.getItem('microjob_lang') || 'en'; // English default
  });

  useEffect(() => {
    localStorage.setItem('microjob_lang', lang);
  }, [lang]);

  const t = (key) => {
    const activeDict = DICTIONARY[lang] || DICTIONARY.en;
    return activeDict[key] || DICTIONARY.en[key] || key;
  };

  const switchLanguage = (newLang) => {
    if (newLang === 'en' || newLang === 'bn') {
      setLang(newLang);
    }
  };

  return (
    <LanguageContext.Provider value={{ lang, t, switchLanguage, isBangla: lang === 'bn' }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
