import React from 'react';

const Skeleton = ({ className = '', count = 1 }) => (
  <>
    {Array.from({ length: count }, (_, i) => (
      <div key={i} className={`animate-pulse bg-gray-200 dark:bg-gray-700 rounded ${className}`}>&nbsp;</div>
    ))}
  </>
);

export const CardSkeleton = () => (
  <div className="card space-y-4">
    <div className="flex justify-between"><Skeleton className="h-6 w-32" /><Skeleton className="h-6 w-16" /></div>
    <Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-3/4" />
    <div className="flex justify-between pt-2"><Skeleton className="h-8 w-20" /><Skeleton className="h-8 w-20" /></div>
  </div>
);

export const TableSkeleton = ({ rows = 5 }) => (
  <div className="space-y-3">
    {Array.from({ length: rows }, (_, i) => (
      <div key={i} className="flex justify-between"><Skeleton className="h-4 w-1/4" /><Skeleton className="h-4 w-1/6" /><Skeleton className="h-4 w-1/6" /></div>
    ))}
  </div>
);

export default Skeleton;
