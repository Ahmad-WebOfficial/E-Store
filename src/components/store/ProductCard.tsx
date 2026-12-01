import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star } from 'lucide-react';
import { Product } from '../../types';
import { useAgriMart } from '../../contexts/AgriMartContext';
import { formatPKR, cn } from '../../lib/utils';
import { AgriImage } from '../ui/AgriImage';
import { WishlistButton } from './WishlistButton';

interface ProductCardProps {
  product: Product;
  className?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, className }) => {
  const { addToCart } = useAgriMart();
  const isOutOfStock = product.stockQuantity <= 0 || product.status === 'Out of Stock';

  return (
    <article
      className={cn(
        'group bg-white border border-[#E5E7EB] rounded-[14px] p-4 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md',
        className
      )}
    >
      <div>
        {/* Image Frame */}
        <div className="relative aspect-square w-full bg-[#F7FAF7] rounded-[10px] overflow-hidden mb-3.5 flex items-center justify-center p-3">
          <Link to={`/product/${product.id}`} className="w-full h-full flex items-center justify-center">
            <AgriImage
              src={product.images[0]}
              alt={product.name}
              className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-[1.03]"
            />
          </Link>

          {product.badge && (
            <span
              className={cn(
                'absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-[6px] text-xs font-semibold text-white',
                product.badge === 'Hot'
                  ? 'bg-[#DC2626]'
                  : product.badge === 'New'
                  ? 'bg-[#064E2B]'
                  : 'bg-[#087A35]'
              )}
            >
              {product.badge}
            </span>
          )}

          <div className="absolute top-2.5 left-2.5">
            <WishlistButton productId={product.id} className="w-8 h-8" />
          </div>
        </div>

        {/* Metadata kicker */}
        <div className="flex items-center justify-between gap-2 text-xs text-[#64748B] mb-1">
          <span className="truncate">{product.brand}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0">{product.packagingSize}</span>
        </div>

        {/* Title */}
        <Link
          to={`/product/${product.id}`}
          className="block font-bold text-[#17251C] text-[15px] leading-snug hover:text-[#087A35] transition-colors line-clamp-2 min-h-[2.6rem]"
        >
          {product.name}
        </Link>

        {/* Rating */}
        <div className="flex items-center gap-1.5 mt-1.5 text-xs text-[#64748B] tabular-nums">
          <Star className="w-3.5 h-3.5 text-[#FACC15] fill-[#FACC15]" />
          <span className="font-semibold text-[#17251C]">{product.rating.toFixed(1)}</span>
          <span>({product.reviewCount})</span>
        </div>
      </div>

      {/* Price + Add to Cart */}
      <div className="pt-3 mt-3 border-t border-[#E5E7EB]">
        <div className="flex items-baseline gap-2 mb-3 tabular-nums">
          <span className="text-base font-bold text-[#087A35]">
            {formatPKR(product.sellingPrice)}
          </span>
          {product.originalPrice && product.originalPrice > product.sellingPrice && (
            <span className="text-xs text-[#64748B] line-through">
              {formatPKR(product.originalPrice)}
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={isOutOfStock}
          onClick={() => addToCart(product.id, 1)}
          className={cn(
            'w-full py-2.5 px-4 rounded-[10px] text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap',
            isOutOfStock
              ? 'bg-slate-100 text-[#64748B] cursor-not-allowed'
              : 'bg-[#087A35] hover:bg-[#064E2B] text-white'
          )}
        >
          <ShoppingCart className="w-4 h-4 shrink-0" />
          <span>{isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
        </button>
      </div>
    </article>
  );
};
