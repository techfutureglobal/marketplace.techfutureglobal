// ==============================================================================
// Modular Landing Page Component: People & Talent Stories Section
// Style Inspiration: "Hire people, not profiles" with Interactive Video Popup
// Modeled with precision after user reference mockup (Dual-Column Modal)
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Architecture: Solid modern colors, zero gradients, vector icons only.
// All comments in 100% professional English.
// ==============================================================================

import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext.jsx';
import {
  User,
  Play,
  Pause,
  X,
  ArrowRight,
  Star,
  ThumbsUp,
  ThumbsDown,
  Volume2,
  VolumeX
} from 'lucide-react';

// Creator story showcase profiles matching the reference mockups
const TALENT_STORIES = [
  {
    id: 'talent-claire',
    name: 'Claire Bacardi',
    nameBn: 'ক্লেয়ার বাকার্ডি',
    role: 'UGC Creator',
    roleBn: 'ইউজিসি ক্রিয়েটর',
    category: 'Video & Animation',
    categoryBn: 'ভিডিও ও অ্যানিমেশন',
    categoryDesc: "Hire a creator to bring your product to life with engaging video reviews, TikToks, and reels.",
    categoryDescBn: 'আকর্ষণীয় ভিডিও রিভিউ, টিকটক এবং রিলসের মাধ্যমে আপনার পণ্য ও ব্র্যান্ডকে মানুষের কাছে তুলে ধরুন।',
    exploreUrl: '/jobs?category=video',
    viewsCount: '412,890',
    likesCount: '3,210',
    bio: "Hear how Claire's video ads for brands led to a TV spot and a news share.",
    bioBn: 'ব্র্যান্ডের জন্য ক্লেয়ারের তৈরি ভিডিও বিজ্ঞাপন কীভাবে টিভি স্পট এবং নিউজে জায়গা করে নিয়েছে।',
    image: '/images/talent/claire.jpg',
    videoPoster: '/images/talent/claire.jpg',
    videoUrl: '/videos/claire.mp4',
    caption: 'Creating',
    moreTalents: [
      {
        name: 'Sarah M.',
        rating: '5',
        skill: 'Lifestyle Video Creator',
        avatar: '/images/talent/rank-harvest.jpg'
      },
      {
        name: 'David K.',
        rating: '4.9',
        skill: 'TikTok Reels Producer',
        isPro: true,
        avatar: '/images/talent/abdullah.jpg'
      },
      {
        name: 'Maya Lin',
        rating: '5',
        skill: 'Unboxing & Product Ads',
        isPro: true,
        avatar: '/images/talent/elon.jpg'
      },
      {
        name: 'Pulse Media',
        rating: '4.8',
        skill: 'Short-Form Content',
        avatar: '/images/talent/eclipse.jpg'
      }
    ]
  },
  {
    id: 'talent-elliott',
    name: 'Elliott Johnson',
    nameBn: 'এলিয়ট জনসন',
    role: 'AI Services',
    roleBn: 'এআই সার্ভিসেস',
    category: 'AI Services',
    categoryBn: 'এআই সার্ভিসেস',
    categoryDesc: 'Learn how Elliot builds AI around your process and stays until it works.',
    categoryDescBn: 'জানুন কীভাবে এলিয়ট আপনার ব্যবসার প্রয়োজন অনুযায়ী কাস্টম এআই সমাধান তৈরি করেন।',
    exploreUrl: '/jobs?category=ai',
    viewsCount: '356,120',
    likesCount: '2,840',
    bio: 'Learn how Elliot builds AI around your process and stays until it works.',
    bioBn: 'জানুন কীভাবে এলিয়ট আপনার ব্যবসার প্রয়োজন অনুযায়ী কাস্টম এআই সমাধান তৈরি করেন।',
    image: '/images/talent/elliott.jpg',
    videoPoster: '/images/talent/elliott.jpg',
    videoUrl: '/videos/elliott.mp4',
    caption: 'Builds',
    moreTalents: [
      {
        name: 'Alex R.',
        rating: '5',
        skill: 'Custom GPT & Automation',
        isPro: true,
        avatar: '/images/talent/rank-harvest.jpg'
      },
      {
        name: 'Sophia Chen',
        rating: '4.9',
        skill: 'AI App Development',
        isPro: true,
        avatar: '/images/talent/abdullah.jpg'
      },
      {
        name: 'Marcus V.',
        rating: '5',
        skill: 'Workflow Orchestration',
        avatar: '/images/talent/elon.jpg'
      },
      {
        name: 'Neural Labs',
        rating: '4.9',
        skill: 'Prompt Engineering',
        avatar: '/images/talent/eclipse.jpg'
      }
    ]
  },
  {
    id: 'talent-josh',
    name: 'Josh Okungbaiye',
    nameBn: 'জশ ওকুংবাইয়ে',
    role: 'Digital Marketer',
    roleBn: 'ডিজিটাল মার্কেটার',
    category: 'Digital Marketing',
    categoryBn: 'ডিজিটাল মার্কেটিং',
    categoryDesc: 'Hire a marketer to help the right customers find your business through ads, email, and content.',
    categoryDescBn: 'বিজ্ঞাপন, ইমেইল ও কনটেন্টের মাধ্যমে সঠিক গ্রাহকদের কাছে পৌঁছাতে দক্ষ মার্কেটার নিয়োগ দিন।',
    exploreUrl: '/jobs?category=marketing',
    viewsCount: '288,611',
    likesCount: '1,977',
    bio: 'See how Josh used empathy and social ads to take an education brand to 4,000+ students.',
    bioBn: 'সোশ্যাল অ্যাড ও স্ট্র্যাটেজির মাধ্যমে কীভাবে জশ একটি এডুকেশন ব্র্যান্ডকে ৪,০০০+ শিক্ষার্থীর কাছে পৌঁছে দিয়েছেন।',
    image: '/images/talent/josh.jpg',
    videoPoster: '/images/talent/josh-video-poster.jpg',
    videoUrl: '/videos/josh.mp4',
    caption: 'Stop',
    moreTalents: [
      {
        name: 'Rank Harvest',
        rating: '4.9',
        skill: 'Generative Engine Optimiz...',
        avatar: '/images/talent/rank-harvest.jpg'
      },
      {
        name: 'Abdullah Awais',
        rating: '4.9',
        skill: 'E-Commerce Market...',
        isPro: true,
        avatar: '/images/talent/abdullah.jpg'
      },
      {
        name: 'Elon B.',
        rating: '5',
        skill: 'Social Media Marketi...',
        isPro: true,
        avatar: '/images/talent/elon.jpg'
      },
      {
        name: 'Eclipse Media',
        rating: '5',
        skill: 'SEO',
        avatar: '/images/talent/eclipse.jpg'
      }
    ]
  }
];

// Fallback image handler for verified card assets
const StoryImage = ({ src, alt }) => {
  const [loadError, setLoadError] = useState(false);

  if (loadError || !src) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800 text-slate-400 select-none">
        <User className="w-12 h-12 stroke-[1.5]" />
        <span className="text-xs font-medium mt-2">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setLoadError(true)}
      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 select-none"
      loading="lazy"
    />
  );
};

export const FeaturesSection = () => {
  const { isBangla } = useLanguage();

  // Active popup story modal state
  const [selectedStory, setSelectedStory] = useState(null);

  // Video playback & audio mute state
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const videoRef = useRef(null);

  // Imperatively control video playback on story modal open
  useEffect(() => {
    if (selectedStory && videoRef.current) {
      // Must set muted to true on DOM element for browser autoplay policies
      videoRef.current.muted = true;
      setIsMuted(true);
      videoRef.current.currentTime = 0;
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => setIsPlaying(true))
          .catch((err) => {
            console.warn('Autoplay prevented by browser:', err);
            setIsPlaying(false);
          });
      }
    }
  }, [selectedStory]);

  // Toggle video play / pause on click
  const handleTogglePlay = (e) => {
    e?.stopPropagation();
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch((err) => {
          console.warn('Playback error:', err);
        });
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  // Toggle audio mute / unmute
  const handleToggleMute = (e) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    const nextMuted = !videoRef.current.muted;
    videoRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  // Close modal on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedStory(null);
      }
    };
    if (selectedStory) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedStory]);

  return (
    <section
      id="freelancer-stories"
      className="w-full bg-white dark:bg-[#0b0f19] py-16 sm:py-20 md:py-24 border-b border-slate-200 dark:border-gray-800 transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header: Minimalist Left-Aligned Typography */}
        <div className="max-w-3xl">
          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-normal text-slate-900 dark:text-white tracking-tight leading-tight">
            {isBangla ? 'শুধু প্রোফাইল নয়, দক্ষ মানুষদের সাথে কাজ করুন' : 'Hire people, not profiles'}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-gray-400 leading-relaxed">
            {isBangla
              ? 'কাজের পেছনের মানুষদের জানুন। তাদের কাজের অভিজ্ঞতা, দক্ষতা এবং তাদের সাথে কাজ করার চমৎকার অনুভূতি উপভোগ করুন।'
              : "Meet the people behind the work. Discover their expertise, perspectives, and what it's like to work with them."}
          </p>
        </div>

        {/* 3-Column Portrait Story Cards Grid */}
        <div className="mt-10 sm:mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {TALENT_STORIES.map((talent) => (
            <div
              key={talent.id}
              onClick={() => setSelectedStory(talent)}
              className="group relative rounded-2xl sm:rounded-3xl overflow-hidden aspect-[4/5] bg-slate-900 border border-slate-200 dark:border-gray-800 shadow-md hover:shadow-2xl transition-all duration-300 cursor-pointer select-none"
            >
              {/* Full Bleed Portrait Image */}
              <StoryImage
                src={talent.image}
                alt={isBangla ? talent.nameBn : talent.name}
              />

              {/* Floating Interactive Play Badge */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedStory(talent);
                }}
                aria-label={`Play story video of ${talent.name}`}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-slate-950/70 hover:bg-[#0f766e] text-white flex items-center justify-center transition-all duration-200 shadow-lg group-hover:scale-110 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white ml-0.5" />
              </button>

              {/* Solid Translucent Bottom Information Panel (No Gradients) */}
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 bg-slate-950/85 backdrop-blur-md border-t border-slate-800/40 text-white">
                <h3 className="text-base sm:text-lg font-bold text-white tracking-tight leading-snug group-hover:text-teal-400 transition-colors">
                  {isBangla ? talent.nameBn : talent.name}
                </h3>
                <p className="text-xs font-semibold text-teal-400 mt-0.5">
                  {isBangla ? talent.roleBn : talent.role}
                </p>
                <p className="text-xs text-gray-300 mt-2.5 leading-relaxed line-clamp-3">
                  {isBangla ? talent.bioBn : talent.bio}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Centered Subtitle Link */}
        <div className="mt-10 sm:mt-14 text-center text-xs sm:text-sm text-slate-600 dark:text-gray-400">
          <span>
            {isBangla ? 'আপনি কি একজন ফ্রিল্যান্সার? ' : 'Are you a freelancer? '}
          </span>
          <Link
            to="/register"
            className="font-bold underline text-slate-900 dark:text-white hover:text-teal-700 dark:hover:text-teal-400 transition-colors"
          >
            {isBangla ? 'আপনার ফ্রিল্যান্সার প্রোফাইল তৈরি করুন' : 'Create your freelancer profile'}
          </Link>
        </div>

      </div>

      {/* ===================================================================== */}
      {/* INTERACTIVE POPUP MODAL (MODELED WITH PRECISION AFTER USER REFERENCE) */}
      {/* ===================================================================== */}
      {selectedStory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 md:p-8 bg-slate-950/80 backdrop-blur-sm transition-opacity"
          onClick={() => setSelectedStory(null)}
        >
          <div
            className="relative w-full max-w-5xl bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-3xl shadow-2xl p-6 sm:p-8 md:p-10 lg:p-12 max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Right Clean Minimalist Close Button */}
            <button
              type="button"
              onClick={() => setSelectedStory(null)}
              aria-label="Close modal"
              className="absolute top-5 right-5 sm:top-6 sm:right-6 text-slate-400 hover:text-slate-800 dark:text-gray-400 dark:hover:text-white transition-colors cursor-pointer z-30"
            >
              <X className="w-6 h-6 stroke-[1.75]" />
            </button>

            {/* Modal Two-Column Layout: Aligned Top-to-Top and Bottom-to-Bottom */}
            <div className="flex flex-col lg:flex-row items-stretch justify-between gap-8 lg:gap-12 lg:min-h-[465px]">
              
              {/* Left Column: Category Info, Explore Button & Related Talent Grid */}
              <div className="flex-1 flex flex-col justify-between py-1">
                
                {/* Top Block: Title, Description & CTA */}
                <div>
                  <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-none">
                    {isBangla ? selectedStory.categoryBn : selectedStory.category}
                  </h3>
                  <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-gray-400 leading-relaxed max-w-lg">
                    {isBangla ? selectedStory.categoryDescBn : selectedStory.categoryDesc}
                  </p>

                  <Link
                    to={selectedStory.exploreUrl}
                    onClick={() => setSelectedStory(null)}
                    className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-950 text-white dark:bg-white dark:text-slate-950 font-semibold text-xs sm:text-sm hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors w-max shadow-sm"
                  >
                    <span>{isBangla ? 'ক্যাটাগরি এক্সপ্লোর করুন' : 'Explore category'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>

                {/* Bottom Block: More Category Talent 2x2 Grid (No Divider Line, Clean Whitespace) */}
                <div className="mt-8 lg:mt-auto">
                  <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mb-3.5">
                    {isBangla
                      ? `আরও ${selectedStory.categoryBn} ফ্রিল্যান্সার`
                      : `More ${selectedStory.category} talent`}
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {selectedStory.moreTalents.map((talentItem, idx) => (
                      <div
                        key={idx}
                        className="bg-white dark:bg-gray-800/90 border border-slate-200 dark:border-gray-700/80 rounded-xl p-3 flex items-center gap-3 hover:border-slate-400 dark:hover:border-gray-500 transition-colors shadow-none"
                      >
                        <img
                          src={talentItem.avatar}
                          alt={talentItem.name}
                          className="w-10 h-10 rounded-full object-cover shrink-0 border border-slate-100 dark:border-gray-700"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                              {talentItem.name}
                            </span>
                            <span className="flex items-center text-xs font-bold text-slate-900 dark:text-white shrink-0 ml-auto sm:ml-0">
                              <Star className="w-3.5 h-3.5 fill-slate-900 text-slate-900 dark:fill-white dark:text-white mr-0.5" />
                              {talentItem.rating}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5 min-w-0">
                            <span className="text-xs text-slate-500 dark:text-gray-400 truncate">
                              {talentItem.skill}
                            </span>
                            {talentItem.isPro && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-purple-100 text-purple-700 dark:bg-purple-950/80 dark:text-purple-300 shrink-0">
                                Pro
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Right Column: Vertical Video Player with Native Visual Alignment */}
              <div className="w-full lg:w-[320px] shrink-0 self-stretch flex items-center justify-center">
                <div className="relative w-full h-[465px] rounded-2xl overflow-hidden bg-black shadow-xl border border-slate-200 dark:border-gray-800 select-none group">
                  
                  {/* HTML5 Video Element (Custom Controls, Direct Local Asset) */}
                  <video
                    ref={videoRef}
                    key={selectedStory.id}
                    src={selectedStory.videoUrl}
                    poster={selectedStory.videoPoster || selectedStory.image}
                    autoPlay
                    loop
                    muted={isMuted}
                    playsInline
                    preload="auto"
                    onClick={handleTogglePlay}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    className="w-full h-full object-cover cursor-pointer"
                  />

                  {/* Top Bar Overlay: Views Count and Audio Mute Toggle */}
                  <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between z-20 pointer-events-none">
                    <span className="text-white text-xs font-bold tracking-tight drop-shadow-md">
                      Viwes {selectedStory.viewsCount}
                    </span>

                    <button
                      type="button"
                      onClick={handleToggleMute}
                      aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                      className="pointer-events-auto w-7 h-7 rounded-md bg-black/50 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer"
                    >
                      {isMuted ? (
                        <VolumeX className="w-4 h-4 text-white" />
                      ) : (
                        <Volume2 className="w-4 h-4 text-white" />
                      )}
                    </button>
                  </div>

                  {/* Upper Pill Overlay: Likes & Dislikes Counter */}
                  <div className="absolute top-11 left-3.5 z-20 pointer-events-auto">
                    <div className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-xs font-semibold flex items-center gap-2 border border-white/10 shadow-sm">
                      <div className="flex items-center gap-1.5 text-white">
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>{selectedStory.likesCount}</span>
                      </div>
                      <span className="text-white/30 text-xs">|</span>
                      <ThumbsDown className="w-3.5 h-3.5 text-white/70 hover:text-white transition-colors cursor-pointer" />
                    </div>
                  </div>

                  {/* Center Video Caption */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                    <span className="text-white font-extrabold text-2xl tracking-wide drop-shadow-lg select-none">
                      {selectedStory.caption || 'Stop'}
                    </span>
                  </div>

                  {/* Play / Pause Floating Overlay Indicator */}
                  {!isPlaying && (
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      aria-label="Play video"
                      className="absolute inset-0 flex items-center justify-center bg-black/40 z-15 cursor-pointer focus:outline-none"
                    >
                      <div className="w-14 h-14 rounded-full bg-slate-900/80 hover:bg-[#0f766e] text-white flex items-center justify-center backdrop-blur-sm transition-transform hover:scale-110 shadow-lg">
                        <Play className="w-6 h-6 fill-white ml-1" />
                      </div>
                    </button>
                  )}

                  {/* Bottom Video Overlay: Creator Info & Profile Link (Direct Video Placement) */}
                  <div className="absolute bottom-0 inset-x-0 p-4 bg-black/50 backdrop-blur-[2px] text-white flex items-end justify-between z-20">
                    <div className="min-w-0 pr-2">
                      <h5 className="font-bold text-base text-white truncate leading-tight drop-shadow-sm">
                        {isBangla ? selectedStory.nameBn : selectedStory.name}
                      </h5>
                      <p className="text-xs text-gray-300 font-medium truncate mt-0.5 drop-shadow-sm">
                        {isBangla ? selectedStory.roleBn : selectedStory.role}
                      </p>
                    </div>

                    <Link
                      to="/jobs"
                      onClick={() => setSelectedStory(null)}
                      className="text-xs font-bold text-white hover:text-teal-400 flex items-center gap-1 transition-colors group/link pb-0.5 shrink-0"
                    >
                      <span>{isBangla ? 'প্রোফাইল দেখুন' : 'View profile'}</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/link:translate-x-1" />
                    </Link>
                  </div>

                </div>
              </div>

            </div>
          </div>
        </div>
      )}

    </section>
  );
};
