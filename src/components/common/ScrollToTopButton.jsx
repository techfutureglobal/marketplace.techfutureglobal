// ==============================================================================
// Floating "Bottom to Top" Scroll Button Component
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Architecture: Solid modern colors, zero gradients, vector icon only.
// Features an animated circular SVG progress ring indicating exact scroll progress.
// Displays live scroll percentage on hover tooltip and smoothly scrolls to top.
// All comments in 100% professional English.
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.jsx';

export const ScrollToTopButton = () => {
  const { isBangla } = useLanguage();
  const [isVisible, setIsVisible] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;

      if (scrollHeight > 0) {
        const progress = Math.min(100, Math.max(0, (scrollTop / scrollHeight) * 100));
        setScrollProgress(progress);
      } else {
        setScrollProgress(0);
      }

      // Show floating button once user scrolls down 200px
      if (scrollTop > 200) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleScrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  // SVG circular progress calculation
  // Radius = 20, Circumference = 2 * PI * 20 ≈ 125.66
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (scrollProgress / 100) * circumference;

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 flex flex-col items-center group transition-all duration-300 ease-out ${
        isVisible
          ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 scale-75 translate-y-6 pointer-events-none'
      }`}
    >
      {/* Scroll Progress Percentage Tooltip on Hover */}
      <div className="mb-1.5 px-2 py-0.5 rounded bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[11px] font-extrabold tracking-tight shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none select-none whitespace-nowrap">
        {Math.round(scrollProgress)}%
      </div>

      {/* Button with SVG Circular Progress Indicator */}
      <button
        type="button"
        onClick={handleScrollToTop}
        aria-label={
          isBangla
            ? `উপরে যান (${Math.round(scrollProgress)}% স্ক্রোল করা হয়েছে)`
            : `Scroll to top (${Math.round(scrollProgress)}% scrolled)`
        }
        title={
          isBangla
            ? `উপরে যান (${Math.round(scrollProgress)}%)`
            : `Scroll to top (${Math.round(scrollProgress)}%)`
        }
        className="relative w-12 h-12 sm:w-[50px] sm:h-[50px] rounded-full flex items-center justify-center bg-white dark:bg-gray-900 shadow-xl hover:shadow-2xl transition-transform duration-200 hover:-translate-y-1 active:scale-90 active:translate-y-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-teal-500"
      >
        {/* SVG Circular Progress Track & Fill */}
        <svg
          className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
          viewBox="0 0 48 48"
        >
          {/* Subtle Background Track Circle */}
          <circle
            cx="24"
            cy="24"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
            className="text-slate-200 dark:text-gray-800"
          />
          {/* Animated Scroll Progress Ring */}
          <circle
            cx="24"
            cy="24"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="text-teal-600 dark:text-teal-400 transition-[stroke-dashoffset] duration-150 ease-out"
          />
        </svg>

        {/* Center Action Surface with Upward Vector Icon */}
        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center bg-slate-900 hover:bg-[#0f766e] dark:bg-slate-800 dark:hover:bg-teal-600 text-white transition-colors duration-200">
          <ArrowUp className="w-5 h-5 stroke-[2.5] transition-transform duration-200 group-hover:-translate-y-0.5" />
        </div>
      </button>
    </div>
  );
};
