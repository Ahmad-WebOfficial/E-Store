import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems?: number;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
}) => {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
      {typeof totalItems === 'number' && (
        <p className="text-sm text-[#64748B] tabular-nums">
          Page <span className="font-semibold text-[#17251C]">{currentPage}</span> of{' '}
          <span className="font-semibold text-[#17251C]">{totalPages}</span> ({totalItems} items)
        </p>
      )}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          aria-label="Previous page"
          className="inline-flex items-center justify-center w-9 h-9 rounded-[8px] border border-[#E5E7EB] bg-white text-[#17251C] hover:bg-[#F7FAF7] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            className={cn(
              'w-9 h-9 rounded-[8px] text-sm font-semibold tabular-nums transition-colors',
              p === currentPage
                ? 'bg-[#087A35] text-white'
                : 'border border-[#E5E7EB] bg-white text-[#17251C] hover:bg-[#EAF7EC]'
            )}
          >
            {p}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
          aria-label="Next page"
          className="inline-flex items-center justify-center w-9 h-9 rounded-[8px] border border-[#E5E7EB] bg-white text-[#17251C] hover:bg-[#F7FAF7] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
