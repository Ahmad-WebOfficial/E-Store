import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { AgriImage } from '../ui/AgriImage';

interface CategoryCardProps {
  title: string;
  subtitle: string;
  categorySlug: string;
  image: string;
  productCount: number;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
  title,
  subtitle,
  categorySlug,
  image,
  productCount,
}) => {
  return (
    <Link
      to={`/shop?category=${encodeURIComponent(categorySlug)}`}
      className="group relative flex items-center justify-between gap-4 bg-[#EAF7EC] border border-[#BBF7D0] rounded-[14px] p-5 overflow-hidden hover:shadow-md transition-all"
    >
      <div className="space-y-1.5 z-10 max-w-[60%]">
        <p className="text-xs font-semibold text-[#087A35] tabular-nums">
          {productCount} Products
        </p>
        <h3 className="text-lg font-bold text-[#064E2B] leading-tight">{title}</h3>
        <p className="text-xs text-[#17251C]/80 leading-relaxed">{subtitle}</p>
        <span className="inline-flex items-center gap-1.5 mt-2 px-3.5 py-1.5 rounded-[8px] bg-[#087A35] text-white text-xs font-semibold group-hover:bg-[#064E2B] transition-colors">
          Shop Now <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </div>
      <div className="w-28 h-28 shrink-0 bg-white/80 rounded-[12px] p-2 flex items-center justify-center border border-white">
        <AgriImage
          src={image}
          alt={title}
          className="w-full h-full object-contain group-hover:scale-105 transition-transform"
        />
      </div>
    </Link>
  );
};
