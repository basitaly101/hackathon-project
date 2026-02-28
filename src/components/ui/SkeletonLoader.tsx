import React from 'react';

export const SkeletonCard: React.FC = () => (
  <div className="rounded-2xl bg-slate-100 dark:bg-slate-800 p-5 animate-pulse">
    <div className="flex justify-between items-start">
      <div className="space-y-3 flex-1">
        <div className="h-3 w-24 bg-slate-200 dark:bg-slate-700 rounded" />
        <div className="h-8 w-16 bg-slate-200 dark:bg-slate-700 rounded" />
        <div className="h-2 w-32 bg-slate-200 dark:bg-slate-700 rounded" />
      </div>
      <div className="w-12 h-12 bg-slate-200 dark:bg-slate-700 rounded-xl" />
    </div>
  </div>
);

export const SkeletonTable: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden animate-pulse">
    <div className="p-4 border-b border-slate-200 dark:border-slate-700">
      <div className="h-4 w-48 bg-slate-200 dark:bg-slate-700 rounded" />
    </div>
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex items-center gap-4 px-4 py-3 border-b border-slate-100 dark:border-slate-700/50 last:border-0">
        <div className="w-10 h-10 bg-slate-200 dark:bg-slate-700 rounded-full" />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-32 bg-slate-200 dark:bg-slate-700 rounded" />
          <div className="h-2 w-48 bg-slate-200 dark:bg-slate-700 rounded" />
        </div>
        <div className="h-6 w-20 bg-slate-200 dark:bg-slate-700 rounded-full" />
      </div>
    ))}
  </div>
);

export const SkeletonChart: React.FC = () => (
  <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-6 animate-pulse">
    <div className="h-4 w-40 bg-slate-200 dark:bg-slate-700 rounded mb-6" />
    <div className="h-64 bg-slate-100 dark:bg-slate-700 rounded-xl" />
  </div>
);
