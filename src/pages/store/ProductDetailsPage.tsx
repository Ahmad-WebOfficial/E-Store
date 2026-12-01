import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ShoppingCart,
  Zap,
  Star,
  CheckCircle2,
  Package,
  Calendar,
  Hash,
  FileText,
} from 'lucide-react';
import { useAgriMart } from '../../contexts/AgriMartContext';
import { INITIAL_CUSTOMER_REVIEWS } from '../../data/mockData';
import { Breadcrumbs } from '../../components/ui/Breadcrumbs';
import { PriceDisplay } from '../../components/ui/PriceDisplay';
import { QuantitySelector } from '../../components/ui/QuantitySelector';
import { WishlistButton } from '../../components/store/WishlistButton';
import { ProductGrid } from '../../components/store/ProductGrid';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { AgriImage } from '../../components/ui/AgriImage';
import { EmptyState } from '../../components/ui/EmptyState';

export const ProductDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { products, addToCart } = useAgriMart();

  const product = products.find((p) => p.id === id);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  if (!product) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16">
        <EmptyState
          title="Product Not Found"
          description="The agricultural product you requested may have been removed or updated."
          actionLabel="Back to Shop"
          onAction={() => navigate('/shop')}
        />
      </div>
    );
  }

  const images = product.images.length > 0 ? product.images : [''];
  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id && p.status === 'Active')
    .slice(0, 4);
  const isOutOfStock = product.stockQuantity <= 0 || product.status === 'Out of Stock';

  const handleBuyNow = () => {
    addToCart(product.id, quantity);
    navigate('/checkout');
  };

  return (
    <div className="bg-[#F7FAF7] py-8">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 space-y-10">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Shop', href: '/shop' },
            { label: product.category, href: `/shop?category=${product.category}` },
            { label: product.name },
          ]}
        />

        {/* Contiguous Purchase Module */}
        <div className="bg-white border border-[#E5E7EB] rounded-[16px] p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Product Gallery */}
          <div className="lg:col-span-5 space-y-3">
            <div className="aspect-square rounded-[14px] bg-[#F7FAF7] border border-[#E5E7EB] p-6 flex items-center justify-center overflow-hidden">
              <AgriImage
                src={images[selectedImageIdx] || images[0]}
                alt={product.name}
                className="w-full h-full object-contain"
              />
            </div>
            {images.length > 1 && (
              <div className="flex items-center gap-3">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    className={`w-20 h-20 rounded-[10px] border p-1.5 bg-[#F7FAF7] overflow-hidden transition-colors ${
                      selectedImageIdx === idx
                        ? 'border-[#087A35] ring-2 ring-[#EAF7EC]'
                        : 'border-[#E5E7EB] hover:border-[#087A35]'
                    }`}
                  >
                    <AgriImage
                      src={img}
                      alt={`${product.name} view ${idx + 1}`}
                      className="w-full h-full object-contain"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Details & Purchase Controls */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-[#64748B]">
                <span className="font-semibold text-[#087A35]">{product.brand}</span>
                <span>·</span>
                <span className="font-mono">SKU: {product.sku}</span>
              </div>
              <StatusBadge status={isOutOfStock ? 'Out of Stock' : 'In Stock'} />
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#17251C]">
                {product.name}
              </h1>
              {product.urduName && (
                <p className="text-sm text-[#64748B] mt-1">{product.urduName}</p>
              )}
            </div>

            <div className="flex items-center gap-3 text-sm tabular-nums">
              <div className="flex items-center gap-1 text-[#FACC15]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.round(product.rating) ? 'fill-[#FACC15]' : 'text-[#E5E7EB]'
                    }`}
                  />
                ))}
              </div>
              <span className="font-bold text-[#17251C]">{product.rating.toFixed(1)}</span>
              <span className="text-[#64748B]">({product.reviewCount} farmer reviews)</span>
            </div>

            <PriceDisplay
              price={product.sellingPrice}
              originalPrice={product.originalPrice}
              size="lg"
            />

            <p className="text-sm sm:text-base text-[#17251C]/85 leading-relaxed">
              {product.description}
            </p>

            {/* Agri Compliance Metadata */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-[12px] bg-[#F7FAF7] border border-[#E5E7EB] text-xs">
              <div className="flex items-start gap-2">
                <Package className="w-4 h-4 text-[#087A35] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[#64748B]">Packaging Size</p>
                  <p className="font-bold text-[#17251C]">{product.packagingSize}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Hash className="w-4 h-4 text-[#087A35] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[#64748B]">Batch Number</p>
                  <p className="font-bold font-mono text-[#17251C]">{product.batchNumber}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Calendar className="w-4 h-4 text-[#087A35] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[#64748B]">Expiry Date</p>
                  <p className="font-bold text-[#17251C] tabular-nums">{product.expiryDate}</p>
                </div>
              </div>
            </div>

            {/* Quantity & Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <QuantitySelector
                value={quantity}
                max={Math.max(1, product.stockQuantity)}
                onChange={setQuantity}
              />
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => addToCart(product.id, quantity)}
                className="flex-1 min-w-[160px] h-11 px-6 rounded-[10px] bg-[#087A35] hover:bg-[#064E2B] disabled:bg-slate-200 disabled:text-[#64748B] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>{isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
              </button>
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={handleBuyNow}
                className="h-11 px-5 rounded-[10px] bg-[#FACC15] hover:bg-yellow-300 disabled:opacity-50 text-[#17251C] text-sm font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <Zap className="w-4 h-4" />
                <span>Buy Now</span>
              </button>
              <WishlistButton productId={product.id} className="w-11 h-11" />
            </div>

            <div className="flex items-center gap-2 text-xs text-[#64748B] pt-1">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
              <span className="tabular-nums">
                {product.stockQuantity} {product.unit}s available in godown · Cash on Delivery available nationwide
              </span>
            </div>
          </div>
        </div>

        {/* Usage Instructions & Specifications */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#064E2B]">
              <FileText className="w-5 h-5 text-[#087A35]" />
              <h2 className="text-lg font-bold">Field Usage Instructions</h2>
            </div>
            <p className="text-sm text-[#17251C] leading-relaxed">
              {product.usageInstructions}
            </p>
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-6 space-y-3">
            <h2 className="text-lg font-bold text-[#17251C]">Technical Specifications</h2>
            <dl className="divide-y divide-[#E5E7EB] text-sm">
              {Object.entries(product.specifications).map(([key, val]) => (
                <div key={key} className="py-2 flex items-center justify-between gap-4">
                  <dt className="text-[#64748B]">{key}</dt>
                  <dd className="font-semibold text-[#17251C] text-right">{val}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Customer Reviews */}
        <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#17251C]">Farmer Reviews</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {INITIAL_CUSTOMER_REVIEWS.map((rev) => (
              <div key={rev.id} className="p-4 rounded-[12px] bg-[#F7FAF7] border border-[#E5E7EB] space-y-2">
                <div className="flex items-center gap-1">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="w-3.5 h-3.5 text-[#FACC15] fill-[#FACC15]" />
                  ))}
                </div>
                <p className="text-sm text-[#17251C]">&ldquo;{rev.comment}&rdquo;</p>
                <p className="text-xs font-semibold text-[#64748B]">
                  {rev.author} · {rev.location}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#17251C]">Related {product.category}</h2>
              <Link
                to={`/shop?category=${product.category}`}
                className="text-sm font-semibold text-[#087A35] hover:underline"
              >
                View More
              </Link>
            </div>
            <ProductGrid products={relatedProducts} columns={4} />
          </div>
        )}
      </div>
    </div>
  );
};
