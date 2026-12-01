import React from 'react';
import { cn } from '../../lib/utils';

interface LoadingSkeletonProps {
  rows?: number;
  className?: string;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({ rows = 4, className }) => {
  return (
    <div className={cn('space-y-3 animate-pulse', className)}>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-12 w-full rounded-[10px] bg-[#EAF7EC]/70 border border-[#E5E7EB]"
        />
      ))}
    </div>
  );
};
