// ==============================================================================
// Clean Empty State Component
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// STRICT MANDATE: Render clean empty-state UI when records are zero.
// ==============================================================================

import React from 'react';
import { Inbox } from 'lucide-react';

export const EmptyState = ({
  icon: Icon = Inbox,
  title = 'No records found',
  description = 'There are currently no items matching your criteria.',
  action = null
}) => {
  return (
    <div className="w-full py-12 px-4 flex flex-col items-center justify-center text-center bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded">
      <div className="p-3 bg-slate-100 dark:bg-gray-800 rounded-full text-slate-500 dark:text-gray-400 mb-3">
        <Icon className="w-8 h-8" />
      </div>
      <h4 className="text-base font-semibold text-slate-800 dark:text-gray-200">
        {title}
      </h4>
      <p className="mt-1 text-sm text-slate-500 dark:text-gray-400 max-w-sm">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
};
