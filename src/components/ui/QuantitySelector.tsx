import React from 'react';
import { Minus, Plus } from 'lucide-react';
import { cn } from '../../lib/utils';

interface QuantitySelectorProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
  size?: 'sm' | 'md';
  className?: string;
}

export const QuantitySelector: React.FC<QuantitySelectorProps> = ({
  value,
  min = 1,
  max = 999,
  onChange,
  size = 'md',
  className,
}) => {
  const btnSize = size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';
  const textSize = size === 'sm' ? 'w-9 text-sm' : 'w-11 text-base';

  return (
    <div
      className={cn(
        'inline-flex items-center border border-[#E5E7EB] rounded-[10px] bg-white overflow-hidden',
        className
      )}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Decrease quantity"
        className={cn(
          btnSize,
          'flex items-center justify-center text-[#17251C] hover:bg-[#F7FAF7] disabled:opacity-40 disabled:cursor-not-allowed transition-colors'
        )}
      >
        <Minus className="w-4 h-4" />
      </button>
      <span
        className={cn(
          textSize,
          'text-center font-semibold text-[#17251C] tabular-nums select-none'
        )}
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Increase quantity"
        className={cn(
          btnSize,
          'flex items-center justify-center text-[#17251C] hover:bg-[#F7FAF7] disabled:opacity-40 disabled:cursor-not-allowed transition-colors'
        )}
      >
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );
};
