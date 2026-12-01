import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Phone,
  User,
  ChevronDown,
  Heart,
  ShoppingCart,
  Menu,
  Sprout,
  Headphones,
  LayoutDashboard,
  ArrowRight,
} from 'lucide-react';
import { useAgriMart } from '../../contexts/AgriMartContext';
import { ProductCategory } from '../../types';
import { SearchBar } from './SearchBar';
import { MobileNavigation } from './MobileNavigation';
import { cn, formatPKR } from '../../lib/utils';

export const UserHeader: React.FC = () => {
  const { products, cartCount, wishlist, user, settings, setIsCartDrawerOpen } = useAgriMart();
  const [openDropdown, setOpenDropdown] = useState<ProductCategory | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const categories: ProductCategory[] = ['Seeds', 'Fertilizers', 'Sprays'];

  return (
    <>
      <header className="sticky top-0 z-40 bg-white border-b border-[#E5E7EB]">
        {/* Top Utility Bar */}
        <div className="bg-[#064E2B] text-white text-xs">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-4">
            <p className="truncate font-medium flex items-center gap-1.5">
              <Sprout className="w-3.5 h-3.5 text-[#FACC15] shrink-0" />
              <span>Together for a Greener Tomorrow — {settings.tagline}</span>
            </p>
            <div className="hidden md:flex items-center gap-4 shrink-0">
              <a
                href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                className="flex items-center gap-1.5 hover:text-[#FACC15] transition-colors whitespace-nowrap"
              >
                <Phone className="w-3.5 h-3.5" />
                <span className="tabular-nums">{settings.phone}</span>
              </a>
              <span className="text-white/25">|</span>
              {user ? (
                <Link
                  to="/account"
                  className="flex items-center gap-1.5 hover:text-[#FACC15] transition-colors whitespace-nowrap font-semibold"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>{user.name}</span>
                </Link>
              ) : (
                <div className="flex items-center gap-1.5 whitespace-nowrap">
                  <User className="w-3.5 h-3.5" />
                  <Link to="/login" className="hover:text-[#FACC15] transition-colors">
                    Login
                  </Link>
                  <span className="text-white/40">/</span>
                  <Link to="/register" className="hover:text-[#FACC15] transition-colors">
                    Register
                  </Link>
                </div>
              )}
              <span className="text-white/25">|</span>
              <Link
                to="/contact"
                className="flex items-center gap-1 hover:text-[#FACC15] transition-colors whitespace-nowrap"
              >
                <Headphones className="w-3.5 h-3.5" />
                <span>Support</span>
              </Link>
              <Link
                to="/admin"
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[6px] bg-[#087A35] hover:bg-[#159447] text-white font-semibold transition-colors whitespace-nowrap"
              >
                <LayoutDashboard className="w-3 h-3" />
                <span>Admin Panel</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Main Navigation Bar */}
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 lg:gap-5">
          {/* Mobile Menu Toggle + Brand */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden w-10 h-10 rounded-[10px] border border-[#E5E7EB] flex items-center justify-center text-[#17251C] hover:bg-[#F7FAF7]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link to="/" className="flex items-center gap-2.5 shrink-0">
              <div className="w-9 h-9 rounded-[10px] bg-[#087A35] flex items-center justify-center text-white shrink-0">
                <Sprout className="w-5 h-5" />
              </div>
              <div className="leading-tight">
                <span className="block text-xl font-extrabold tracking-tight text-[#064E2B] whitespace-nowrap">
                  AgriMart
                </span>
                <span className="hidden xl:block text-[10px] font-medium text-[#64748B] whitespace-nowrap">
                  Agri Solutions for a Better Future
                </span>
              </div>
            </Link>
          </div>

          {/* Primary Nav Links */}
          <nav ref={navRef} className="hidden lg:flex items-center gap-1 text-sm font-semibold text-[#17251C]">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                cn(
                  'px-3.5 py-2 rounded-full transition-colors whitespace-nowrap shrink-0',
                  isActive ? 'bg-[#087A35] text-white' : 'hover:bg-[#EAF7EC] hover:text-[#087A35]'
                )
              }
            >
              Home
            </NavLink>

            {categories.map((cat) => {
              const catItems = products
                .filter((p) => p.status === 'Active' && p.category === cat)
                .slice(0, 4);
              const isOpen = openDropdown === cat;
              return (
                <div key={cat} className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenDropdown(isOpen ? null : cat)}
                    className={cn(
                      'px-3 py-2 rounded-full flex items-center gap-1 transition-colors whitespace-nowrap shrink-0',
                      isOpen
                        ? 'bg-[#EAF7EC] text-[#087A35]'
                        : 'hover:bg-[#EAF7EC] hover:text-[#087A35]'
                    )}
                  >
                    <span>{cat}</span>
                    <ChevronDown
                      className={cn('w-3.5 h-3.5 transition-transform', isOpen && 'rotate-180')}
                    />
                  </button>

                  {isOpen && (
                    <div className="absolute left-0 top-12 w-72 bg-white border border-[#E5E7EB] rounded-[14px] shadow-xl p-2.5 z-50 space-y-1">
                      <div className="px-2.5 py-1.5 flex items-center justify-between border-b border-[#E5E7EB]">
                        <span className="text-xs font-bold text-[#064E2B]">{cat} Catalog</span>
                        <Link
                          to={`/shop?category=${cat}`}
                          onClick={() => setOpenDropdown(null)}
                          className="text-xs font-semibold text-[#087A35] hover:underline flex items-center gap-1"
                        >
                          View All <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                      {catItems.map((item) => (
                        <Link
                          key={item.id}
                          to={`/product/${item.id}`}
                          onClick={() => setOpenDropdown(null)}
                          className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-[8px] hover:bg-[#EAF7EC] transition-colors"
                        >
                          <span className="text-xs font-semibold text-[#17251C] truncate">
                            {item.name}
                          </span>
                          <span className="text-xs font-bold text-[#087A35] tabular-nums shrink-0">
                            {formatPKR(item.sellingPrice)}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            <NavLink
              to="/crop-purchase"
              className={({ isActive }) =>
                cn(
                  'px-3 py-2 rounded-full transition-colors whitespace-nowrap shrink-0',
                  isActive ? 'bg-[#087A35] text-white' : 'hover:bg-[#EAF7EC] hover:text-[#087A35]'
                )
              }
            >
              Crop Purchase
            </NavLink>
            <NavLink
              to="/about"
              className={({ isActive }) =>
                cn(
                  'px-3 py-2 rounded-full transition-colors whitespace-nowrap shrink-0',
                  isActive ? 'bg-[#087A35] text-white' : 'hover:bg-[#EAF7EC] hover:text-[#087A35]'
                )
              }
            >
              About
            </NavLink>
            <NavLink
              to="/contact"
              className={({ isActive }) =>
                cn(
                  'px-3 py-2 rounded-full transition-colors whitespace-nowrap shrink-0',
                  isActive ? 'bg-[#087A35] text-white' : 'hover:bg-[#EAF7EC] hover:text-[#087A35]'
                )
              }
            >
              Contact
            </NavLink>
          </nav>

          {/* Search + Wishlist + Cart */}
          <div className="flex items-center gap-2 sm:gap-2.5 flex-1 lg:flex-initial justify-end">
            <div className="hidden md:block w-56 xl:w-64">
              <SearchBar placeholder="Search seeds, fertilizers, sprays..." />
            </div>

            <button
              type="button"
              onClick={() => navigate('/account?tab=wishlist')}
              aria-label="Wishlist"
              className="relative w-10 h-10 rounded-[10px] border border-[#E5E7EB] flex items-center justify-center text-[#17251C] hover:bg-[#EAF7EC] hover:text-[#087A35] transition-colors shrink-0"
            >
              <Heart className="w-5 h-5" />
              <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#DC2626] text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
                {wishlist.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsCartDrawerOpen(true)}
              aria-label="Open shopping cart"
              className="relative w-10 h-10 rounded-[10px] border border-[#E5E7EB] flex items-center justify-center text-[#17251C] hover:bg-[#EAF7EC] hover:text-[#087A35] transition-colors shrink-0"
            >
              <ShoppingCart className="w-5 h-5" />
              <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#DC2626] text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      <MobileNavigation isOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
    </>
  );
};
