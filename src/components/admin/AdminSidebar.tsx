import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Wheat,
  Warehouse,
  TrendingUp,
  ShoppingCart,
  Users,
  Tractor,
  Monitor,
  Wallet,
  BarChart3,
  UserCog,
  Settings,
  LogOut,
  ChevronDown,
  Sprout,
  Store,
  X,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAgriMart } from '../../contexts/AgriMartContext';

interface AdminSidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logoutUser, settings } = useAgriMart();

  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({
    products: true,
    cropPurchase: false,
    finance: false,
  });

  const toggleMenu = (key: string) => {
    setOpenMenus((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isRouteActive = (path: string, exact = false) => {
    const fullPath = location.pathname + location.search;
    if (exact) return fullPath === path || location.pathname === path;
    return fullPath === path || location.pathname.startsWith(path.split('?')[0] + '/');
  };

  const navContent = (
    <div className="w-[250px] h-full bg-[#064E2B] text-white flex flex-col select-none">
      {/* Brand Header */}
      <div className="px-5 h-16 flex items-center justify-between border-b border-white/10 shrink-0">
        <Link to="/admin" onClick={onCloseMobile} className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[10px] bg-[#087A35] flex items-center justify-center">
            <Sprout className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-base font-extrabold leading-none">{settings.businessName}</p>
            <p className="text-[11px] text-[#EAF7EC]/75 mt-0.5">{settings.tagline}</p>
          </div>
        </Link>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close sidebar"
          className="lg:hidden w-8 h-8 rounded-[8px] flex items-center justify-center hover:bg-white/10"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1 text-sm">
        <Link
          to="/admin"
          onClick={onCloseMobile}
          className={cn(
            'flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] font-semibold transition-colors',
            location.pathname === '/admin'
              ? 'bg-[#087A35] text-white'
              : 'text-white/85 hover:bg-[#12643B] hover:text-white'
          )}
        >
          <LayoutDashboard className="w-4 h-4 shrink-0" />
          <span>Dashboard</span>
        </Link>

        {/* Products Expandable */}
        <div>
          <button
            type="button"
            onClick={() => toggleMenu('products')}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-[10px] font-semibold text-white/85 hover:bg-[#12643B] hover:text-white transition-colors"
          >
            <span className="flex items-center gap-3">
              <Package className="w-4 h-4 shrink-0" />
              <span>Products</span>
            </span>
            <ChevronDown
              className={cn('w-4 h-4 transition-transform', openMenus.products && 'rotate-180')}
            />
          </button>
          {openMenus.products && (
            <div className="mt-1 ml-4 pl-3 border-l border-white/15 space-y-0.5 text-xs">
              {[
                { label: 'All Products', to: '/admin/products' },
                { label: 'Add Product', to: '/admin/products/new' },
                { label: 'Categories', to: '/admin/categories' },
                { label: 'Brands', to: '/admin/brands' },
                { label: 'Seeds', to: '/admin/products?category=Seeds' },
                { label: 'Fertilizers', to: '/admin/products?category=Fertilizers' },
                { label: 'Sprays', to: '/admin/products?category=Sprays' },
              ].map((sub) => (
                <Link
                  key={sub.to}
                  to={sub.to}
                  onClick={onCloseMobile}
                  className={cn(
                    'block px-3 py-2 rounded-[8px] transition-colors',
                    location.pathname + location.search === sub.to
                      ? 'bg-[#087A35] text-white font-semibold'
                      : 'text-white/75 hover:bg-[#12643B] hover:text-white'
                  )}
                >
                  {sub.label}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Crop Purchasing Expandable */}
        <div>
          <button
            type="button"
            onClick={() => toggleMenu('cropPurchase')}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-[10px] font-semibold text-white/85 hover:bg-[#12643B] hover:text-white transition-colors"
          >
            <span className="flex items-center gap-3">
              <Wheat className="w-4 h-4 shrink-0" />
              <span>Crop Purchasing</span>
            </span>
            <ChevronDown
              className={cn('w-4 h-4 transition-transform', openMenus.cropPurchase && 'rotate-180')}
            />
          </button>
          {openMenus.cropPurchase && (
            <div className="mt-1 ml-4 pl-3 border-l border-white/15 space-y-0.5 text-xs">
              {[
                { label: 'All Requests & Purchases', to: '/admin/crop-purchasing' },
                { label: 'Add Purchase', to: '/admin/crop-purchasing/new' },
                { label: 'Farmer Payments', to: '/admin/crop-purchasing?tab=payments' },
              ].map((sub) => (
                <Link
                  key={sub.to}
                  to={sub.to}
                  onClick={onCloseMobile}
                  className={cn(
                    'block px-3 py-2 rounded-[8px] transition-colors',
                    location.pathname + location.search === sub.to
                      ? 'bg-[#087A35] text-white font-semibold'
                      : 'text-white/75 hover:bg-[#12643B] hover:text-white'
                  )}
                >
                  {sub.label}
                </Link>
              ))}
            </div>
          )}
        </div>

        <Link
          to="/admin/crop-inventory"
          onClick={onCloseMobile}
          className={cn(
            'flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] font-semibold transition-colors',
            isRouteActive('/admin/crop-inventory', true)
              ? 'bg-[#087A35] text-white'
              : 'text-white/85 hover:bg-[#12643B] hover:text-white'
          )}
        >
          <Warehouse className="w-4 h-4 shrink-0" />
          <span>Crop Inventory</span>
        </Link>

        <Link
          to="/admin/crop-selling"
          onClick={onCloseMobile}
          className={cn(
            'flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] font-semibold transition-colors',
            isRouteActive('/admin/crop-selling', true)
              ? 'bg-[#087A35] text-white'
              : 'text-white/85 hover:bg-[#12643B] hover:text-white'
          )}
        >
          <TrendingUp className="w-4 h-4 shrink-0" />
          <span>Crop Selling</span>
        </Link>

        <Link
          to="/admin/orders"
          onClick={onCloseMobile}
          className={cn(
            'flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] font-semibold transition-colors',
            isRouteActive('/admin/orders', true)
              ? 'bg-[#087A35] text-white'
              : 'text-white/85 hover:bg-[#12643B] hover:text-white'
          )}
        >
          <ShoppingCart className="w-4 h-4 shrink-0" />
          <span>Orders</span>
        </Link>

        <Link
          to="/admin/customers"
          onClick={onCloseMobile}
          className={cn(
            'flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] font-semibold transition-colors',
            isRouteActive('/admin/customers', true)
              ? 'bg-[#087A35] text-white'
              : 'text-white/85 hover:bg-[#12643B] hover:text-white'
          )}
        >
          <Users className="w-4 h-4 shrink-0" />
          <span>Customers</span>
        </Link>

        <Link
          to="/admin/farmers"
          onClick={onCloseMobile}
          className={cn(
            'flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] font-semibold transition-colors',
            isRouteActive('/admin/farmers', true)
              ? 'bg-[#087A35] text-white'
              : 'text-white/85 hover:bg-[#12643B] hover:text-white'
          )}
        >
          <Tractor className="w-4 h-4 shrink-0" />
          <span>Farmers</span>
        </Link>

        <Link
          to="/admin/pos"
          onClick={onCloseMobile}
          className={cn(
            'flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] font-semibold transition-colors',
            isRouteActive('/admin/pos', true)
              ? 'bg-[#087A35] text-white'
              : 'text-white/85 hover:bg-[#12643B] hover:text-white'
          )}
        >
          <Monitor className="w-4 h-4 shrink-0" />
          <span>POS System</span>
        </Link>

        {/* Accounts & Finance */}
        <div>
          <button
            type="button"
            onClick={() => toggleMenu('finance')}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-[10px] font-semibold text-white/85 hover:bg-[#12643B] hover:text-white transition-colors"
          >
            <span className="flex items-center gap-3">
              <Wallet className="w-4 h-4 shrink-0" />
              <span>Accounts &amp; Finance</span>
            </span>
            <ChevronDown
              className={cn('w-4 h-4 transition-transform', openMenus.finance && 'rotate-180')}
            />
          </button>
          {openMenus.finance && (
            <div className="mt-1 ml-4 pl-3 border-l border-white/15 space-y-0.5 text-xs">
              {[
                { label: 'Income', to: '/admin/finance?tab=income' },
                { label: 'Expenses', to: '/admin/finance?tab=expenses' },
                { label: 'Payments & Ledger', to: '/admin/finance?tab=payments' },
              ].map((sub) => (
                <Link
                  key={sub.to}
                  to={sub.to}
                  onClick={onCloseMobile}
                  className={cn(
                    'block px-3 py-2 rounded-[8px] transition-colors',
                    location.pathname + location.search === sub.to
                      ? 'bg-[#087A35] text-white font-semibold'
                      : 'text-white/75 hover:bg-[#12643B] hover:text-white'
                  )}
                >
                  {sub.label}
                </Link>
              ))}
            </div>
          )}
        </div>

        <Link
          to="/admin/reports"
          onClick={onCloseMobile}
          className={cn(
            'flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] font-semibold transition-colors',
            isRouteActive('/admin/reports', true)
              ? 'bg-[#087A35] text-white'
              : 'text-white/85 hover:bg-[#12643B] hover:text-white'
          )}
        >
          <BarChart3 className="w-4 h-4 shrink-0" />
          <span>Reports &amp; Analytics</span>
        </Link>

        <Link
          to="/admin/staff"
          onClick={onCloseMobile}
          className={cn(
            'flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] font-semibold transition-colors',
            isRouteActive('/admin/staff', true)
              ? 'bg-[#087A35] text-white'
              : 'text-white/85 hover:bg-[#12643B] hover:text-white'
          )}
        >
          <UserCog className="w-4 h-4 shrink-0" />
          <span>Staff Management</span>
        </Link>

        <Link
          to="/admin/settings"
          onClick={onCloseMobile}
          className={cn(
            'flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] font-semibold transition-colors',
            isRouteActive('/admin/settings', true)
              ? 'bg-[#087A35] text-white'
              : 'text-white/85 hover:bg-[#12643B] hover:text-white'
          )}
        >
          <Settings className="w-4 h-4 shrink-0" />
          <span>Settings</span>
        </Link>
      </nav>

      {/* Footer Actions */}
      <div className="p-3 border-t border-white/10 space-y-1.5">
        <Link
          to="/"
          className="flex items-center gap-2.5 px-3.5 py-2 rounded-[10px] bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors"
        >
          <Store className="w-4 h-4 text-[#FACC15]" />
          <span>View User Storefront</span>
        </Link>
        <button
          type="button"
          onClick={() => {
            logoutUser();
            navigate('/login');
          }}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-[10px] text-xs font-semibold text-red-200 hover:bg-red-900/40 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[250px] shrink-0 sticky top-0 h-screen">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/50 lg:hidden"
          onClick={onCloseMobile}
        >
          <div onClick={(e) => e.stopPropagation()} className="h-full">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
};
