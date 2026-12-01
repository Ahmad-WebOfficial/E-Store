import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sprout,
  Truck,
  ShieldCheck,
  Headphones,
  Award,
  ArrowRight,
  ShoppingCart,
  Star,
  Tractor,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react';
import { useAgriMart } from '../../contexts/AgriMartContext';
import { IMAGES, INITIAL_CUSTOMER_REVIEWS } from '../../data/mockData';
import { formatPKR, cn } from '../../lib/utils';
import { AgriImage } from '../../components/ui/AgriImage';
import { WishlistButton } from '../../components/store/WishlistButton';

const HERO_SLIDES = [
  {
    headlineLine1: 'Grow Better.',
    headlineLine2: 'Harvest More.',
    subtitle: 'Trusted seeds, fertilizers & crop protection for every farmer.',
    image: IMAGES.heroFarmer,
  },
  {
    headlineLine1: 'Pure Seeds.',
    headlineLine2: 'Stronger Yields.',
    subtitle: 'Certified wheat, hybrid maize, and Basmati varieties tested for high germination.',
    image: IMAGES.cropPurchaseWheat,
  },
  {
    headlineLine1: 'Sell Harvest.',
    headlineLine2: 'Instant Payment.',
    subtitle: 'Direct crop procurement at fair mandi market rates with digital weighbridge slips.',
    image: IMAGES.heroFarmer,
  },
];

export const HomePage: React.FC = () => {
  const { products, addToCart } = useAgriMart();
  const [slideIdx, setSlideIdx] = useState(0);
  const [reviewIdx, setReviewIdx] = useState(0);

  const activeProducts = products.filter((p) => p.status === 'Active');
  // Show popular products sorted by soldCount (plus newly added products stay accessible via Shop/Categories)
  const popularProducts = [...activeProducts]
    .sort((a, b) => b.soldCount - a.soldCount)
    .slice(0, 4);

  const seedProducts = activeProducts.filter((p) => p.category === 'Seeds');
  const fertilizerProducts = activeProducts.filter((p) => p.category === 'Fertilizers');
  const sprayProducts = activeProducts.filter((p) => p.category === 'Sprays');

  const categoryShowcase = [
    {
      name: 'Seeds',
      subtitle: 'High Quality Seeds for Better Yield',
      count: seedProducts.length,
      image: seedProducts[0]?.images[0] || IMAGES.wheatSeeds,
      bgImage: IMAGES.cropPurchaseWheat,
      to: '/shop?category=Seeds',
    },
    {
      name: 'Fertilizers',
      subtitle: 'Premium Fertilizers for Healthy Crops',
      count: fertilizerProducts.length,
      image: fertilizerProducts[0]?.images[0] || IMAGES.ureaFertilizer,
      secondaryImage: fertilizerProducts[1]?.images[0] || IMAGES.dapFertilizer,
      bgImage: IMAGES.heroFarmer,
      to: '/shop?category=Fertilizers',
    },
    {
      name: 'Sprays',
      subtitle: 'Effective Crop Protection',
      count: sprayProducts.length,
      image: sprayProducts[0]?.images[0] || IMAGES.sprayBottle,
      bgImage: IMAGES.heroFarmer,
      to: '/shop?category=Sprays',
    },
  ];

  const benefits = [
    { icon: Award, title: 'Quality Products', subtitle: 'Guaranteed' },
    { icon: ShieldCheck, title: 'Secure Orders', subtitle: '& Payments' },
    { icon: Headphones, title: 'Farmer Support', subtitle: 'Always Here' },
    { icon: Truck, title: 'Reliable Delivery', subtitle: 'Across Pakistan' },
  ];

  const currentSlide = HERO_SLIDES[slideIdx];
  const currentReview = INITIAL_CUSTOMER_REVIEWS[reviewIdx];

  return (
    <div className="bg-white">
      {/* 1. Full-Width Hero Banner (matches reference layout) */}
      <section className="relative w-full overflow-hidden border-b border-[#E5E7EB] min-h-[380px] sm:min-h-[430px] flex items-center">
        <AgriImage
          src={currentSlide.image}
          alt="Pakistani farmer inspecting lush green crops"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        {/* Crisp left-to-right light daylight scrim so dark green typography reads clearly */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/80 to-white/10" />

        <div className="relative z-10 max-w-[1400px] mx-auto w-full px-4 sm:px-6 py-12 sm:py-16">
          <div className="max-w-xl space-y-4">
            <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-extrabold leading-[1.06] tracking-tight text-[#064E2B]">
              <span className="block">{currentSlide.headlineLine1}</span>
              <span className="block">{currentSlide.headlineLine2}</span>
            </h1>

            <p className="text-base sm:text-lg text-[#17251C] font-medium max-w-md leading-relaxed">
              {currentSlide.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#087A35] hover:bg-[#064E2B] text-white text-sm font-semibold shadow-sm transition-colors whitespace-nowrap"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Shop Products</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/crop-purchase"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/90 hover:bg-[#EAF7EC] text-[#064E2B] border border-[#087A35] text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <Sprout className="w-4 h-4 text-[#087A35]" />
                <span>Sell Your Crops</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Slide Indicator Dots */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2">
          {HERO_SLIDES.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSlideIdx(idx)}
              aria-label={`Hero slide ${idx + 1}`}
              className={cn(
                'h-2.5 rounded-full transition-all',
                slideIdx === idx ? 'w-6 bg-[#087A35]' : 'w-2.5 bg-white/80 border border-[#087A35]/40'
              )}
            />
          ))}
        </div>
      </section>

      {/* 2. Three Category Showcase Cards (Seeds, Fertilizers, Sprays) */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-7 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {categoryShowcase.map((cat) => (
            <div
              key={cat.name}
              className="group relative rounded-[16px] overflow-hidden border border-[#E5E7EB] min-h-[210px] flex items-center justify-between p-5 sm:p-6 bg-[#064E2B]"
            >
              <AgriImage
                src={cat.bgImage}
                alt={cat.name}
                className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#064E2B]/90 via-[#064E2B]/65 to-[#064E2B]/35" />

              <div className="relative z-10 max-w-[58%] space-y-2.5 text-white">
                <h2 className="text-2xl sm:text-[26px] font-extrabold leading-tight">
                  {cat.name}
                </h2>
                <p className="text-xs sm:text-sm text-[#EAF7EC] leading-snug">
                  {cat.subtitle}
                </p>
                <p className="text-[11px] font-semibold text-[#FACC15] tabular-nums">
                  {cat.count} Products Available
                </p>
                <div className="pt-1">
                  <Link
                    to={cat.to}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FACC15] hover:bg-yellow-300 text-[#17251C] text-xs font-bold transition-colors whitespace-nowrap"
                  >
                    <span>Explore</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              <div className="relative z-10 flex items-center justify-end gap-1.5 shrink-0">
                {cat.secondaryImage && (
                  <div className="w-20 h-28 rounded-[10px] bg-white/95 p-1.5 shadow-md hidden sm:flex items-center justify-center -mr-4 rotate-[-4deg]">
                    <AgriImage
                      src={cat.secondaryImage}
                      alt={`${cat.name} pack`}
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}
                <div className="w-24 h-32 sm:w-28 sm:h-36 rounded-[12px] bg-white p-2 shadow-lg flex items-center justify-center">
                  <AgriImage
                    src={cat.image}
                    alt={`${cat.name} featured product`}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Popular Products Section (4-card clean horizontal grid) */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 pb-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[8px] bg-[#EAF7EC] text-[#087A35] flex items-center justify-center">
              <Sprout className="w-5 h-5" />
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#17251C]">
              Popular Products
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E5E7EB] bg-white hover:border-[#087A35] text-xs sm:text-sm font-semibold text-[#17251C] hover:text-[#087A35] transition-colors"
          >
            <span>View All Products</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {popularProducts.map((product) => {
            const isOutOfStock = product.stockQuantity <= 0 || product.status === 'Out of Stock';
            return (
              <article
                key={product.id}
                className="relative bg-white border border-[#E5E7EB] rounded-[14px] p-4 flex items-center gap-4 hover:shadow-md hover:border-[#087A35]/40 transition-all"
              >
                <div className="absolute top-2.5 right-2.5">
                  <WishlistButton productId={product.id} className="w-7 h-7 border-transparent" />
                </div>

                <Link
                  to={`/product/${product.id}`}
                  className="w-24 h-28 rounded-[10px] bg-[#F7FAF7] p-2 flex items-center justify-center shrink-0"
                >
                  <AgriImage
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-contain"
                  />
                </Link>

                <div className="flex-1 min-w-0 space-y-1.5 pr-4">
                  <Link
                    to={`/product/${product.id}`}
                    className="block text-sm font-bold text-[#17251C] hover:text-[#087A35] line-clamp-2 leading-snug"
                  >
                    {product.name}
                  </Link>
                  <p className="text-xs text-[#64748B] truncate">{product.packagingSize}</p>
                  <p className="text-base font-extrabold text-[#17251C] tabular-nums">
                    {formatPKR(product.sellingPrice)}
                  </p>
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => addToCart(product.id, 1)}
                    className={cn(
                      'mt-1 w-full py-2 px-3 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap',
                      isOutOfStock
                        ? 'bg-slate-100 text-[#64748B] cursor-not-allowed'
                        : 'bg-[#087A35] hover:bg-[#064E2B] text-white'
                    )}
                  >
                    <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
                    <span>{isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. Dark Green Service Benefits Strip (matches bottom bar in screenshot) */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 pb-10">
        <div className="bg-[#064E2B] text-white rounded-[14px] px-4 sm:px-6 py-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-white/15 gap-4 lg:gap-0">
          {benefits.map((b) => {
            const Icon = b.icon;
            return (
              <div key={b.title} className="flex items-center justify-start lg:justify-center gap-3.5 px-3 py-1">
                <Icon className="w-8 h-8 text-[#FACC15] shrink-0" />
                <div>
                  <p className="text-sm font-bold text-white leading-tight">{b.title}</p>
                  <p className="text-xs text-[#EAF7EC]/85 mt-0.5">{b.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Direct Crop Purchasing & Farmer Testimonials */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 rounded-[16px] border border-[#BBF7D0] bg-[#EAF7EC] p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-3 max-w-lg">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#087A35]">
                <Tractor className="w-4 h-4" />
                <span>Direct Crop Procurement</span>
              </div>
              <h3 className="text-2xl font-extrabold text-[#064E2B]">
                Sell Your Wheat, Rice &amp; Maize Directly to AgriMart
              </h3>
              <ul className="space-y-1.5 text-sm text-[#17251C]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#087A35] shrink-0" />
                  <span>Transparent digital weighbridge &amp; fair mandi rates</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#087A35] shrink-0" />
                  <span>Same-day bank or cash settlement with zero hidden deductions</span>
                </li>
              </ul>
              <div className="pt-1">
                <Link
                  to="/crop-purchase"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[10px] bg-[#087A35] hover:bg-[#064E2B] text-white text-sm font-semibold transition-colors"
                >
                  <span>Register Crop Lot</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
            <div className="w-full sm:w-56 h-44 rounded-[12px] overflow-hidden border border-[#BBF7D0] shrink-0">
              <AgriImage
                src={IMAGES.cropPurchaseWheat}
                alt="Golden wheat grain sacks"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-4 bg-white border border-[#E5E7EB] rounded-[16px] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <h3 className="text-base font-bold text-[#17251C]">Farmer Testimonials</h3>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setReviewIdx((i) =>
                        i === 0 ? INITIAL_CUSTOMER_REVIEWS.length - 1 : i - 1
                      )
                    }
                    aria-label="Previous review"
                    className="w-7 h-7 rounded-[6px] border border-[#E5E7EB] flex items-center justify-center text-[#64748B] hover:text-[#087A35] hover:bg-[#EAF7EC]"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setReviewIdx((i) => (i + 1) % INITIAL_CUSTOMER_REVIEWS.length)
                    }
                    aria-label="Next review"
                    className="w-7 h-7 rounded-[6px] border border-[#E5E7EB] flex items-center justify-center text-[#64748B] hover:text-[#087A35] hover:bg-[#EAF7EC]"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-sm text-[#17251C] leading-relaxed italic">
                &ldquo;{currentReview.comment}&rdquo;
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-[#E5E7EB] flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-[#17251C]">{currentReview.author}</p>
                <p className="text-xs text-[#64748B]">{currentReview.location}</p>
              </div>
              <div className="flex items-center gap-0.5">
                {Array.from({ length: currentReview.rating }).map((_, idx) => (
                  <Star key={idx} className="w-4 h-4 text-[#FACC15] fill-[#FACC15]" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
