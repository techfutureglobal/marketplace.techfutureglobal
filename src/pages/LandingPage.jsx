// ==============================================================================
// Central Orchestrator Page: Landing Page
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// STRICT MANDATE: Modular section-based architecture.
// Any section can be toggled on/off in 1 second by commenting out its single line.
// ==============================================================================

import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar.jsx';
import { Footer } from '../components/common/Footer.jsx';

// Modular Section Components (Instant 1-second one-line toggle)
import { HeroSection } from '../components/landing/HeroSection.jsx';
import { StatsSection } from '../components/landing/StatsSection.jsx';
import { TalentShowcaseSection } from '../components/landing/TalentShowcaseSection.jsx';
import { HowItWorksSection } from '../components/landing/HowItWorksSection.jsx';
import { FeaturesSection } from '../components/landing/FeaturesSection.jsx';
import { LiveTasksSection } from '../components/landing/LiveTasksSection.jsx';
import { RateCalculatorSection } from '../components/landing/RateCalculatorSection.jsx';
import { TestimonialsSection } from '../components/landing/TestimonialsSection.jsx';
import { FaqSection } from '../components/landing/FaqSection.jsx';
import { CtaSection } from '../components/landing/CtaSection.jsx';

export const LandingPage = () => {
  const location = useLocation();

  // Handle hash scrolling on page load or hash change
  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      }
    }
  }, [location.hash]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-gray-100 transition-colors">
      {/* Global Navigation Bar */}
      <Navbar />

      {/* Main Page Orchestration Flow */}
      <main className="flex-1">
        {/* 1. Hero Section: Value Proposition & Live Product Card */}
        <HeroSection />

        {/* 2. Stats Section: Verified Metrics & Payout Figures */}
        <StatsSection />

        {/* 3. Talent Showcase: Interactive Expandable Goal Accordion (Fiverr Style) */}
        <TalentShowcaseSection />

        {/* 4. Live Tasks Marketplace Preview */}
        <LiveTasksSection />

        {/* 5. How It Works: 3-Step Guided Workflow for Buyers & Freelancers */}
        <HowItWorksSection />

        {/* 6. Talent Stories Showcase: "Hire people, not profiles" */}
        <FeaturesSection />

        {/* 7. Real User Testimonials */}
        <TestimonialsSection />

        {/* 8. Frequently Asked Questions (FAQ) */}
        <FaqSection />

        {/* 9. Final Call-To-Action (CTA) */}
        <CtaSection />
      </main>

      {/* Global Modular Footer */}
      <Footer />
    </div>
  );
};

export default LandingPage;
