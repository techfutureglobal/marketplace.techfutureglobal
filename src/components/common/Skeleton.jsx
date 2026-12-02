// ==============================================================================
// Clean UI Skeleton Loader Component
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// STRICT MANDATE: Render clean UI skeletons while data is loading.
// Fake fallback arrays and dummy data are strictly forbidden.
// ==============================================================================

import React from 'react';

export const Skeleton = ({ className = '', count = 1 }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`animate-pulse bg-slate-200 dark:bg-gray-800 rounded ${className}`}
        />
      ))}
    </>
  );
};

export const CardSkeleton = () => (
  <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded p-6 shadow-sm space-y-4">
    <div className="flex justify-between items-center">
      <Skeleton className="h-6 w-1/3" />
      <Skeleton className="h-5 w-16 rounded-full" />
    </div>
    <Skeleton className="h-4 w-full" />
    <Skeleton className="h-4 w-4/5" />
    <div className="pt-4 border-t border-slate-100 dark:border-gray-800 flex justify-between items-center">
      <Skeleton className="h-5 w-24" />
      <Skeleton className="h-8 w-28 rounded" />
    </div>
  </div>
);

export const TableSkeleton = ({ rows = 5, cols = 5 }) => (
  <div className="w-full bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded overflow-hidden">
    <div className="p-4 border-b border-slate-200 dark:border-gray-800 flex gap-4">
      {Array.from({ length: cols }).map((_, i) => (
        <Skeleton key={i} className="h-4 flex-1" />
      ))}
    </div>
    <div className="divide-y divide-slate-100 dark:divide-gray-800">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="p-4 flex gap-4 items-center">
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton key={c} className="h-4 flex-1" />
          ))}
        </div>
      ))}
    </div>
  </div>
);
