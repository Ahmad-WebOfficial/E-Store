import React from 'react';
import { PackageOpen } from 'lucide-react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6 bg-white border border-[#E5E7EB] rounded-[14px]">
      <div className="w-12 h-12 rounded-[12px] bg-[#EAF7EC] text-[#087A35] flex items-center justify-center mb-3">
        {icon || <PackageOpen className="w-6 h-6" />}
      </div>
      <h4 className="text-base font-bold text-[#17251C]">{title}</h4>
      <p className="text-sm text-[#64748B] max-w-md mt-1">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 px-4 py-2 rounded-[10px] bg-[#087A35] text-white text-sm font-semibold hover:bg-[#064E2B] transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
