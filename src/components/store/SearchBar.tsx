import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useAgriMart } from '../../contexts/AgriMartContext';
import { formatPKR, cn } from '../../lib/utils';
import { AgriImage } from '../ui/AgriImage';

interface SearchBarProps {
  placeholder?: string;
  className?: string;
  onSearchSubmit?: (query: string) => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  placeholder = 'Search seeds, fertilizers, sprays...',
  className,
  onSearchSubmit,
}) => {
  const { products } = useAgriMart();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const suggestions = query.trim()
    ? products
        .filter(
          (p) =>
            p.status === 'Active' &&
            (p.name.toLowerCase().includes(query.toLowerCase()) ||
              p.brand.toLowerCase().includes(query.toLowerCase()) ||
              p.category.toLowerCase().includes(query.toLowerCase()))
        )
        .slice(0, 5)
    : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setOpen(false);
    if (onSearchSubmit) {
      onSearchSubmit(query);
    } else {
      navigate(`/shop?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <div ref={containerRef} className={cn('relative w-full', className)}>
      <form onSubmit={handleSubmit} className="flex items-center w-full">
        <div className="relative flex-1">
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            placeholder={placeholder}
            aria-label="Search agricultural products"
            className="w-full h-10 pl-3.5 pr-8 text-sm bg-white border border-r-0 border-[#E5E7EB] rounded-l-[10px] outline-none focus:border-[#087A35] text-[#17251C] placeholder:text-[#64748B]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#17251C]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <button
          type="submit"
          aria-label="Search"
          className="h-10 px-3.5 bg-[#087A35] hover:bg-[#064E2B] text-white rounded-r-[10px] flex items-center justify-center transition-colors shrink-0"
        >
          <Search className="w-4 h-4" />
        </button>
      </form>

      {open && query.trim().length > 0 && (
        <div className="absolute left-0 right-0 top-11 z-40 bg-white border border-[#E5E7EB] rounded-[12px] shadow-lg overflow-hidden">
          {suggestions.length === 0 ? (
            <div className="p-4 text-sm text-[#64748B]">
              No products matching &ldquo;{query}&rdquo;
            </div>
          ) : (
            <ul className="divide-y divide-[#E5E7EB]">
              {suggestions.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      navigate(`/product/${p.id}`);
                    }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 text-left hover:bg-[#F7FAF7] transition-colors"
                  >
                    <AgriImage
                      src={p.images[0]}
                      alt={p.name}
                      className="w-10 h-10 object-contain rounded-[6px] bg-[#F7FAF7] shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#17251C] truncate">
                        {p.name}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {p.category} · {p.brand}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-[#087A35] tabular-nums shrink-0">
                      {formatPKR(p.sellingPrice)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};
