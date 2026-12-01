import React from 'react';
import { formatPKR, cn } from '../../lib/utils';

interface PriceDisplayProps {
  price: number;
  originalPrice?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const PriceDisplay: React.FC<PriceDisplayProps> = ({
  price,
  originalPrice,
  size = 'md',
  className,
}) => {
  const hasDiscount = originalPrice && originalPrice > price;
  const discountPct = hasDiscount
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;

  return (
    <div className={cn('flex flex-wrap items-baseline gap-2 tabular-nums', className)}>
      <span
        className={cn(
          'font-bold text-[#087A35]',
          size === 'sm' && 'text-sm',
          size === 'md' && 'text-base',
          size === 'lg' && 'text-2xl'
        )}
      >
        {formatPKR(price)}
      </span>
      {hasDiscount && (
        <>
          <span
            className={cn(
              'text-[#64748B] line-through',
              size === 'lg' ? 'text-base' : 'text-xs'
            )}
          >
            {formatPKR(originalPrice)}
          </span>
          <span className="text-xs font-semibold text-[#16A34A]">
            Save {discountPct}%
          </span>
        </>
      )}
    </div>
  );
};
