import React from 'react';
import { Heart } from 'lucide-react';
import { useAgriMart } from '../../contexts/AgriMartContext';
import { cn } from '../../lib/utils';

interface WishlistButtonProps {
  productId: string;
  className?: string;
}

export const WishlistButton: React.FC<WishlistButtonProps> = ({ productId, className }) => {
  const { wishlist, toggleWishlist } = useAgriMart();
  const active = wishlist.includes(productId);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(productId);
      }}
      aria-label={active ? 'Remove from wishlist' : 'Add to wishlist'}
      className={cn(
        'w-9 h-9 rounded-[8px] border flex items-center justify-center transition-colors',
        active
          ? 'bg-red-50 border-red-200 text-[#DC2626]'
          : 'bg-white border-[#E5E7EB] text-[#64748B] hover:text-[#DC2626] hover:border-red-200',
        className
      )}
    >
      <Heart className={cn('w-4 h-4', active && 'fill-current')} />
    </button>
  );
};
