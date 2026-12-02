// ==============================================================================
// Modular Landing Page Component: FAQ Section
// Style Inspiration: Minimalist 2-Column FAQs with Hover-to-Expand Accordion
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Architecture: Solid modern colors, zero gradients, Lucide vector icons only.
// Interaction: Hovering over questions smoothly reveals the answers.
// All comments in 100% professional English.
// ==============================================================================

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext.jsx';
import {
  ChevronDown,
  Search,
  Sparkles,
  ArrowRight,
  Headphones
} from 'lucide-react';

export const FaqSection = () => {
  const { isBangla } = useLanguage();
  const navigate = useNavigate();

  // Active accordion index (defaults to first question open)
  const [openIndex, setOpenIndex] = useState(0);

  // Bottom search box state
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/jobs?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/jobs');
    }
  };

  // Comprehensive FAQ list for Bangladesh Micro Job Marketplace
  const faqs = [
    {
      q: 'What is MicroJob BD?',
      qBn: 'মাইক্রো জব বিডি (MicroJob BD) কী?',
      a: 'MicroJob BD is a premier social promotion and micro task marketplace in Bangladesh where businesses, marketers, and creators connect with thousands of verified local digital earners. From Facebook page likes, YouTube watch-time, and TikTok engagement to app reviews and signups, tasks are completed with authenticated screenshot proofs and instant mobile banking payouts.',
      aBn: 'মাইক্রো জব বিডি বাংলাদেশের একটি আধুনিক সোশ্যাল প্রমোশন ও মাইক্রো টাস্ক মার্কেটপ্লেস। এখানে বায়াররা ফেসবুক, ইউটিউব, টিকটক, অ্যাপ রিভিউ বা সাইন-আপের কাজ অর্ডার করতে পারেন এবং হাজারো ভেরিফাইড বাংলাদেশী ফ্রিল্যান্সার সেই কাজগুলো সম্পন্ন করে বিকাশ, নগদ বা রকেটে সরাসরি টাকা আয় করেন।'
    },
    {
      q: 'How do businesses actually use MicroJob BD?',
      qBn: 'বায়ার বা প্রতিষ্ঠানগুলো কীভাবে এই প্ল্যাটফর্ম ব্যবহার করে?',
      a: 'Businesses select a target platform (Facebook, YouTube, TikTok, Telegram, etc.), customize task instructions, specify quantity, and fund orders securely via bKash, Nagad, Rocket, or Upay. The campaign publishes immediately, and verified freelancers claim single-use slots, perform the requested actions, and upload verifiable proof.',
      aBn: 'বায়াররা তাদের প্রয়োজন অনুযায়ী সোশ্যাল প্ল্যাটফর্ম (যেমন: ফেসবুক, ইউটিউব, টিকটক ইত্যাদি) নির্বাচন করে পরিমাণ ও নির্দেশনা দেন এবং বিকাশ/নগদে পেমেন্ট সম্পন্ন করেন। পেমেন্ট ভেরিফাই হওয়ামাত্রই কাজটি লাইভ হয় এবং ফ্রিল্যান্সাররা কাজ শেষ করে স্ক্রিনশট প্রুফ জমা দেন।'
    },
    {
      q: 'How do I find the right freelancer without spending hours searching?',
      qBn: 'হাজারো ফ্রিল্যান্সার না খুঁজে কীভাবে সহজে কাজ করিয়ে নেওয়া যায়?',
      a: 'You do not need to manually interview or hire individuals one by one. When your order is published on the marketplace, our concurrency-locked distribution engine opens verified slots to active workers across Bangladesh who complete the jobs and submit proof for your review.',
      aBn: 'আপনাকে আলাদা করে কারো সাথে যোগাযোগ করতে হবে না। আপনি শুধু কাজের ক্যাম্পেইন পোস্ট করলেই আমাদের স্বয়ংক্রিয় সিস্টেম ভেরিফাইড ও সক্রিয় কর্মীদের কাছে কাজটি পৌঁছে দেয় এবং তারা নির্ধারিত সময়ের মধ্যে কাজ শেষ করে প্রুফ দেয়।'
    },
    {
      q: 'Are marketplace freelancers vetted and protected from fraud?',
      qBn: 'ফ্রিল্যান্সাররা কি ভেরিফাইড এবং চিটিং প্রতিরোধের কী ব্যবস্থা আছে?',
      a: 'Yes. All freelancers undergo profile verification. Our anti-cheat engine blocks duplicate claims by the same user, enforces a strict 2-hour proof submission window, inspects uploaded screenshot hashes, and penalizes unverified accounts to ensure authentic human engagement.',
      aBn: 'হ্যাঁ, সকল ফ্রিল্যান্সার ভেরিফাইড। একই ফ্রিল্যান্সার বারবার কাজ ক্লেইম করা, ফেক স্ক্রিনশট বা ডুপ্লিকেট প্রুফ জমা দেওয়া কঠোর অ্যান্টি-চিট সিস্টেম দ্বারা স্বয়ংক্রিয়ভাবে ব্লক করা হয়।'
    },
    {
      q: 'How does payment work, and am I protected if something goes wrong?',
      qBn: 'পেমেন্ট কীভাবে কাজ করে এবং কাজের নিশ্চয়তা কী?',
      a: 'Payments are handled transparently via bKash, Nagad, Rocket, and Upay. Task rewards are held securely in platform escrow and are only credited to a freelancer when their submitted proof is verified. If a submission fails to meet instructions, it is rejected and your slot is refunded.',
      aBn: 'পেমেন্ট সম্পন্ন হয় বিকাশ, নগদ ও রকেটের মাধ্যমে। ফ্রিল্যান্সারের কাজ সঠিক প্রমাণিত না হওয়া পর্যন্ত রিওয়ার্ড আটকে থাকে। কাজ মনমতো না হলে বা ফেক প্রুফ দিলে তা বাতিল করে দেওয়া হয়।'
    },
    {
      q: 'How is this different from hiring an agency or posting on a job board?',
      qBn: 'ঐতিহ্যবাহী এজেন্সি বা জব বোর্ডের তুলনায় এটি কেন সেরা?',
      a: 'Agencies demand expensive monthly retainers and job boards require lengthy interview processes. MicroJob BD delivers crowd engagement starting at just ৳0.80 per task with no subscriptions, transparent per-task rates, and live progress tracking in real time.',
      aBn: 'এজেন্সির মতো কোনো বড় অঙ্কের চুক্তি বা মাসিক ফি ছাড়াই প্রতি কাজের জন্য মাত্র ৳০.৮০ থেকে শুরু করে আপনি কাজ করিয়ে নিতে পারেন। কোনো ইন্টারভিউয়ের ঝামেলা নেই এবং লাইভ প্রোগ্রেস দেখা যায়।'
    }
  ];

  return (
    <section id="faq" className="w-full bg-white dark:bg-[#0b0f19] py-16 sm:py-24 border-b border-slate-200 dark:border-gray-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* ================================================================= */}
        {/* TOP SECTION: 2-COLUMN MINIMALIST FAQ ACCORDION (FIVERR STYLE) */}
        {/* ================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">

          {/* Left Column: Big Minimalist Heading */}
          <div className="lg:col-span-4">
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-light text-slate-900 dark:text-white tracking-tight leading-none">
              {isBangla ? 'সাধারণ জিজ্ঞাসা' : 'FAQs'}
            </h2>
            <p className="mt-4 text-sm text-slate-500 dark:text-gray-400 leading-relaxed max-w-sm">
              {isBangla
                ? 'মাইক্রো জব অর্ডার, ফ্রিল্যান্সার ভেরিফিকেশন ও মোবাইল পেমেন্ট সংক্রান্ত যাবতীয় তথ্যাবলী।'
                : 'Everything you need to know about ordering social promotions, verified tasks, and instant mobile banking payouts.'}
            </p>
          </div>

          {/* Right Column: Clean Accordion List with Hover-to-Expand */}
          <div className="lg:col-span-8 divide-y divide-slate-200 dark:divide-gray-800 border-t border-b border-slate-200 dark:border-gray-800">
            {faqs.map((faq, idx) => {
              const isOpen = openIndex === idx;

              return (
                <div
                  key={idx}
                  onMouseEnter={() => setOpenIndex(idx)}
                  className="py-5 sm:py-6 transition-colors"
                >
                  {/* Question Button (Click or Hover triggers open) */}
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    className="w-full text-left flex justify-between items-center gap-4 group cursor-pointer focus:outline-none"
                    aria-expanded={isOpen}
                  >
                    <span
                      className={`text-base sm:text-lg font-bold transition-colors leading-snug ${isOpen
                        ? 'text-teal-700 dark:text-teal-400'
                        : 'text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-400'
                        }`}
                    >
                      {isBangla ? faq.qBn : faq.q}
                    </span>

                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 transition-transform duration-300 shrink-0 ${isOpen
                        ? 'rotate-180 text-teal-700 dark:text-teal-400'
                        : 'group-hover:text-slate-900 dark:group-hover:text-white'
                        }`}
                    />
                  </button>

                  {/* Answer Text (Smooth Slide Down) */}
                  <div
                    className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-96 opacity-100 pt-3' : 'max-h-0 opacity-0'
                      }`}
                  >
                    <p className="text-sm sm:text-[15px] text-slate-600 dark:text-gray-400 leading-relaxed">
                      {isBangla ? faq.aBn : faq.a}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

        </div>

        {/* ================================================================= */}
        {/* BOTTOM SECTION: "Find freelance talent, your way" (2 CARDS) */}
        {/* ================================================================= */}
        <div className="mt-20 sm:mt-28">

          <h3 className="text-2xl sm:text-3xl md:text-4xl font-normal text-slate-900 dark:text-white text-center mb-8 sm:mb-10 tracking-tight">
            {isBangla ? 'পছন্দমতো ফ্রিল্যান্স ট্যালেন্ট খুঁজুন' : 'Find freelance talent, your way'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-8xl mx-auto">

            {/* Card 1: Search by service */}
            <div className="md:col-span-2 bg-slate-50 dark:bg-gray-900/70 border border-slate-200 dark:border-gray-800 rounded-xl p-6 sm:p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Search className="w-4 h-4 text-slate-900 dark:text-white stroke-[2.2]" />
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">
                    {isBangla ? 'সার্ভিস অনুযায়ী খুঁজুন' : 'Search by service'}
                  </h4>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-gray-400 leading-relaxed">
                  {isBangla
                    ? 'আপনার প্রয়োজনীয় কাজ বা সোশ্যাল প্ল্যাটফর্ম অনুযায়ী সেরা ফ্রিল্যান্সার বাছাই করুন।'
                    : 'Discover freelancers by service and choose from top talent across Bangladesh.'}
                </p>
              </div>

              {/* Embedded Search Form */}
              <form onSubmit={handleSearchSubmit} className="mt-6 relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    isBangla
                      ? 'যেকোনো সার্ভিস খুঁজুন (যেমন: পেজ লাইক, সাবস্ক্রাইব)...'
                      : 'Search for any service'
                  }
                  className="w-full pl-4 pr-12 py-3 rounded-lg bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-teal-600 transition-colors shadow-sm"
                />
                <button
                  type="submit"
                  aria-label="Search"
                  className="w-8 h-8 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-teal-700 dark:hover:bg-teal-400 dark:hover:text-white flex items-center justify-center absolute right-2.5 top-2 transition-colors cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>

            {/* Card 2: Post a targeted micro job */}
            <div className="md:col-span-1 bg-slate-50 dark:bg-gray-900/70 border border-slate-200 dark:border-gray-800 rounded-xl p-6 sm:p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4 text-slate-900 dark:text-white stroke-[2.2]" />
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">
                    {isBangla ? 'কাস্টম মাইক্রো টাস্ক পোস্ট করুন' : 'Post a targeted micro task'}
                  </h4>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-gray-400 leading-relaxed">
                  {isBangla
                    ? 'আপনার কাজের বিবরণ, টার্গেট পরিমাণ ও বাজেট নির্ধারণ করুন; ভেরিফাইড কর্মীরা দ্রুত সম্পন্ন করবে।'
                    : 'Share a task description and budget, and verified local workers will complete it with screenshot proof.'}
                </p>
              </div>

              {/* Action Link with Arrow */}
              <div className="mt-6 pt-2">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-900 dark:text-white hover:text-teal-700 dark:hover:text-teal-400 transition-colors group"
                >
                  <span>{isBangla ? 'ক্যাম্পেইন শুরু করুন' : 'Post a campaign now'}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>
            </div>

          </div>

          {/* Bottom Help Disclaimer */}
          <div className="mt-8 text-center text-xs text-slate-500 dark:text-gray-400 flex items-center justify-center gap-1.5">
            <Headphones className="w-3.5 h-3.5" />
            <span>
              {isBangla
                ? 'সরাসরি কারো সাথে কথা বলতে চান?'
                : 'Prefer to speak with someone directly?'}
            </span>
            <Link
              to="/support"
              className="font-bold underline text-slate-800 dark:text-gray-200 hover:text-teal-700 dark:hover:text-teal-400 transition-colors ml-1"
            >
              {isBangla ? '২৪/৭ সাপোর্ট টিকেট খুলুন' : 'Contact 24/7 Support'}
            </Link>
          </div>

        </div>

      </div>
    </section>
  );
};
