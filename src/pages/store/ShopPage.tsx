import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import { useAgriMart } from '../../contexts/AgriMartContext';
import { ProductCategory } from '../../types';
import { ProductGrid } from '../../components/store/ProductGrid';
import { Breadcrumbs } from '../../components/ui/Breadcrumbs';
import { Pagination } from '../../components/ui/Pagination';
import { SearchBar } from '../../components/store/SearchBar';
import { formatPKR } from '../../lib/utils';

type SortOption = 'popular' | 'price-asc' | 'price-desc' | 'newest';

export const ShopPage: React.FC = () => {
  const { products, brands } = useAgriMart();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCat = (searchParams.get('category') as ProductCategory | 'All') || 'All';
  const initialQ = searchParams.get('q') || '';

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCat);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(6000);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>(initialQ);
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [page, setPage] = useState<number>(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || 'All');
    setSearchQuery(searchParams.get('q') || '');
    setPage(1);
  }, [searchParams]);

  const pageSize = 8;

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => p.status !== 'Draft')
      .filter((p) => (selectedCategory === 'All' ? true : p.category === selectedCategory))
      .filter((p) => (selectedBrands.length === 0 ? true : selectedBrands.includes(p.brand)))
      .filter((p) => p.sellingPrice <= maxPrice)
      .filter((p) => (inStockOnly ? p.stockQuantity > 0 : true))
      .filter((p) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.sellingPrice - b.sellingPrice;
        if (sortBy === 'price-desc') return b.sellingPrice - a.sellingPrice;
        if (sortBy === 'newest') return b.id.localeCompare(a.id);
        return b.soldCount - a.soldCount;
      });
  }, [products, selectedCategory, selectedBrands, maxPrice, inStockOnly, searchQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const paginatedProducts = filteredProducts.slice((page - 1) * pageSize, page * pageSize);

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    setPage(1);
    const next = new URLSearchParams(searchParams);
    if (cat === 'All') next.delete('category');
    else next.set('category', cat);
    setSearchParams(next);
  };

  const toggleBrand = (brandName: string) => {
    setPage(1);
    setSelectedBrands((prev) =>
      prev.includes(brandName) ? prev.filter((b) => b !== brandName) : [...prev, brandName]
    );
  };

  const resetAllFilters = () => {
    setSelectedCategory('All');
    setSelectedBrands([]);
    setMaxPrice(6000);
    setInStockOnly(false);
    setSearchQuery('');
    setSortBy('popular');
    setPage(1);
    setSearchParams({});
  };

  const filterSidebarContent = (
    <div className="space-y-6">
      {/* Category */}
      <div>
        <h3 className="text-sm font-bold text-[#17251C] mb-3">Categories</h3>
        <div className="space-y-1.5">
          {['All', 'Seeds', 'Fertilizers', 'Sprays'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChange(cat)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-[8px] text-sm font-medium transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#087A35] text-white'
                  : 'text-[#17251C] hover:bg-[#EAF7EC]'
              }`}
            >
              <span>{cat === 'All' ? 'All Products' : cat}</span>
              <span className="text-xs opacity-80 tabular-nums">
                {
                  products.filter(
                    (p) => p.status !== 'Draft' && (cat === 'All' ? true : p.category === cat)
                  ).length
                }
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Brands */}
      <div className="pt-4 border-t border-[#E5E7EB]">
        <h3 className="text-sm font-bold text-[#17251C] mb-3">Brands</h3>
        <div className="space-y-2">
          {brands.map((brand) => (
            <label
              key={brand.id}
              className="flex items-center gap-2.5 text-sm text-[#17251C] cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedBrands.includes(brand.name)}
                onChange={() => toggleBrand(brand.name)}
                className="w-4 h-4 accent-[#087A35] rounded"
              />
              <span>{brand.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="pt-4 border-t border-[#E5E7EB]">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-bold text-[#17251C]">Max Price</h3>
          <span className="text-xs font-bold text-[#087A35] tabular-nums">
            {formatPKR(maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={500}
          max={6000}
          step={250}
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(Number(e.target.value));
            setPage(1);
          }}
          className="w-full accent-[#087A35]"
        />
        <div className="flex justify-between text-[11px] text-[#64748B] tabular-nums mt-1">
          <span>PKR 500</span>
          <span>PKR 6,000</span>
        </div>
      </div>

      {/* Availability */}
      <div className="pt-4 border-t border-[#E5E7EB]">
        <h3 className="text-sm font-bold text-[#17251C] mb-2.5">Availability</h3>
        <label className="flex items-center gap-2.5 text-sm text-[#17251C] cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => {
              setInStockOnly(e.target.checked);
              setPage(1);
            }}
            className="w-4 h-4 accent-[#087A35] rounded"
          />
          <span>In Stock Only</span>
        </label>
      </div>

      <button
        type="button"
        onClick={resetAllFilters}
        className="w-full py-2 px-4 rounded-[10px] border border-[#E5E7EB] text-xs font-semibold text-[#17251C] hover:bg-[#F7FAF7] transition-colors"
      >
        Reset All Filters
      </button>
    </div>
  );

  return (
    <div className="bg-[#F7FAF7] min-h-screen py-8">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 space-y-6">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Shop', href: '/shop' },
            ...(selectedCategory !== 'All' ? [{ label: selectedCategory }] : []),
          ]}
        />

        {/* Page Title & Toolbar */}
        <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#17251C]">
              {selectedCategory === 'All' ? 'Agricultural Store' : selectedCategory}
            </h1>
            <p className="text-sm text-[#64748B] tabular-nums mt-0.5">
              Showing {filteredProducts.length} certified products
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="w-full sm:w-64">
              <SearchBar
                placeholder="Filter by product or SKU..."
                onSearchSubmit={(q) => {
                  setSearchQuery(q);
                  setPage(1);
                }}
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort products"
              className="h-10 px-3.5 text-sm font-medium bg-white border border-[#E5E7EB] rounded-[10px] text-[#17251C] outline-none focus:border-[#087A35]"
            >
              <option value="popular">Sort: Most Popular</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Sort: Newest</option>
            </select>

            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden h-10 px-4 rounded-[10px] border border-[#E5E7EB] bg-white text-sm font-semibold text-[#17251C] flex items-center gap-2"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#087A35]" />
              <span>Filters</span>
            </button>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 bg-white border border-[#E5E7EB] rounded-[14px] p-5 sticky top-28">
            {filterSidebarContent}
          </aside>

          {/* Product Grid + Pagination */}
          <div className="lg:col-span-9 space-y-6">
            <ProductGrid
              products={paginatedProducts}
              columns={3}
              onResetFilters={resetAllFilters}
            />
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={setPage}
              totalItems={filteredProducts.length}
            />
          </div>
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/50 lg:hidden"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="w-80 max-w-[85vw] bg-white h-full p-5 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#E5E7EB]">
              <h2 className="text-base font-bold text-[#17251C]">Filter Products</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[#64748B] hover:bg-[#F7FAF7]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterSidebarContent}
          </div>
        </div>
      )}
    </div>
  );
};
