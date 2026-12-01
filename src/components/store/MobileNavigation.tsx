import React from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  Home,
  ShoppingBag,
  Wheat,
  Info,
  Phone,
  Sprout,
  Droplets,
  SprayCan,
  User,
  LayoutDashboard,
} from 'lucide-react';
import { useAgriMart } from '../../contexts/AgriMartContext';
import { SearchBar } from './SearchBar';

interface MobileNavigationProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileNavigation: React.FC<MobileNavigationProps> = ({ isOpen, onClose }) => {
  const { user, settings } = useAgriMart();

  if (!isOpen) return null;

  const links = [
    { label: 'Home', to: '/', icon: Home },
    { label: 'All Shop Products', to: '/shop', icon: ShoppingBag },
    { label: 'Seeds', to: '/shop?category=Seeds', icon: Sprout },
    { label: 'Fertilizers', to: '/shop?category=Fertilizers', icon: Droplets },
    { label: 'Sprays', to: '/shop?category=Sprays', icon: SprayCan },
    { label: 'Crop Purchase (Sell Crops)', to: '/crop-purchase', icon: Wheat },
    { label: 'About Us', to: '/about', icon: Info },
    { label: 'Contact', to: '/contact', icon: Phone },
  ];

  return (
    <div className="fixed inset-0 z-50 flex bg-black/50 backdrop-blur-[2px]" onClick={onClose}>
      <aside
        className="w-80 max-w-[85vw] bg-white h-full flex flex-col shadow-2xl overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
        aria-label="Mobile navigation"
      >
        <div className="flex items-center justify-between px-5 py-4 bg-[#064E2B] text-white">
          <div>
            <p className="text-lg font-extrabold tracking-tight">{settings.businessName}</p>
            <p className="text-xs text-[#EAF7EC]/80">{settings.tagline}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="w-9 h-9 rounded-[8px] flex items-center justify-center hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 border-b border-[#E5E7EB]">
          <SearchBar onSearchSubmit={() => onClose()} />
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={onClose}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] text-sm font-semibold text-[#17251C] hover:bg-[#EAF7EC] hover:text-[#087A35] transition-colors"
              >
                <Icon className="w-4 h-4 text-[#087A35]" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#E5E7EB] space-y-2.5 bg-[#F7FAF7]">
          <Link
            to={user ? '/account' : '/login'}
            onClick={onClose}
            className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-[10px] bg-[#087A35] text-white text-sm font-semibold hover:bg-[#064E2B]"
          >
            <User className="w-4 h-4" />
            <span>{user ? `Account (${user.name})` : 'Login / Register'}</span>
          </Link>
          <Link
            to="/admin"
            onClick={onClose}
            className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-[10px] border border-[#E5E7EB] bg-white text-[#17251C] text-sm font-semibold hover:bg-[#EAF7EC]"
          >
            <LayoutDashboard className="w-4 h-4 text-[#087A35]" />
            <span>Admin & POS Portal</span>
          </Link>
        </div>
      </aside>
    </div>
  );
};
