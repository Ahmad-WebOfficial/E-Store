import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  Bell,
  ChevronDown,
  Store,
  Settings,
  RotateCcw,
  AlertTriangle,
  Wheat,
  User,
} from 'lucide-react';
import { useAgriMart } from '../../contexts/AgriMartContext';

interface AdminHeaderProps {
  onOpenMobileSidebar: () => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({ onOpenMobileSidebar }) => {
  const { products, cropRequests, resetDemoData } = useAgriMart();
  const [searchTerm, setSearchTerm] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const lowStockProducts = products.filter((p) => p.stockQuantity <= 20);
  const pendingRequests = cropRequests.filter((r) => r.status === 'Pending Review');
  const alertCount = lowStockProducts.length + pendingRequests.length;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    navigate(`/admin/products?q=${encodeURIComponent(searchTerm.trim())}`);
    setSearchTerm('');
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E5E7EB] px-4 sm:px-6 flex items-center justify-between gap-4 no-print">
      <div className="flex items-center gap-3 flex-1 max-w-md">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Toggle admin sidebar"
          className="lg:hidden w-10 h-10 rounded-[10px] border border-[#E5E7EB] flex items-center justify-center text-[#17251C] hover:bg-[#F7FAF7]"
        >
          <Menu className="w-5 h-5" />
        </button>

        <form onSubmit={handleSearch} className="relative flex-1">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search products, SKU, orders..."
            className="w-full h-10 pl-10 pr-4 text-sm bg-[#F7FAF7] border border-[#E5E7EB] rounded-[10px] outline-none focus:bg-white focus:border-[#087A35] text-[#17251C]"
          />
        </form>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <Link
          to="/admin/pos"
          className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-[#EAF7EC] text-[#087A35] text-xs font-bold hover:bg-[#087A35] hover:text-white transition-colors"
        >
          Open POS
        </Link>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((o) => !o)}
            aria-label="Notifications"
            className="relative w-10 h-10 rounded-[10px] border border-[#E5E7EB] flex items-center justify-center text-[#17251C] hover:bg-[#F7FAF7]"
          >
            <Bell className="w-5 h-5" />
            {alertCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#DC2626] text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
                {alertCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-12 w-80 bg-white border border-[#E5E7EB] rounded-[14px] shadow-xl p-4 z-50 space-y-3">
              <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-2">
                <h3 className="text-sm font-bold text-[#17251C]">Alerts &amp; Requests</h3>
                <span className="text-xs font-semibold text-[#087A35] tabular-nums">
                  {alertCount} active
                </span>
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto text-xs">
                {lowStockProducts.map((p) => (
                  <Link
                    key={p.id}
                    to="/admin/products"
                    onClick={() => setNotifOpen(false)}
                    className="flex items-start gap-2.5 p-2 rounded-[8px] hover:bg-[#F7FAF7]"
                  >
                    <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-[#17251C]">Low Stock: {p.name}</p>
                      <p className="text-[#64748B]">Only {p.stockQuantity} {p.unit}(s) left</p>
                    </div>
                  </Link>
                ))}
                {pendingRequests.map((req) => (
                  <Link
                    key={req.id}
                    to="/admin/crop-purchasing"
                    onClick={() => setNotifOpen(false)}
                    className="flex items-start gap-2.5 p-2 rounded-[8px] hover:bg-[#F7FAF7]"
                  >
                    <Wheat className="w-4 h-4 text-[#087A35] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-[#17251C]">Crop Offer: {req.farmerName}</p>
                      <p className="text-[#64748B]">
                        {req.quantity} {req.unit} {req.cropType}
                      </p>
                    </div>
                  </Link>
                ))}
                {alertCount === 0 && (
                  <p className="text-[#64748B] py-3 text-center">All caught up!</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Admin Profile Dropdown */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen((o) => !o)}
            className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-[10px] border border-[#E5E7EB] hover:bg-[#F7FAF7] transition-colors"
          >
            <div className="w-8 h-8 rounded-[8px] bg-[#064E2B] text-white flex items-center justify-center shrink-0">
              <User className="w-4 h-4" />
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-bold text-[#17251C] leading-none">Admin</p>
              <p className="text-[11px] text-[#64748B] mt-0.5">Super Admin</p>
            </div>
            <ChevronDown className="w-4 h-4 text-[#64748B]" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-12 w-56 bg-white border border-[#E5E7EB] rounded-[12px] shadow-xl p-1.5 z-50 text-sm">
              <Link
                to="/"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-[8px] text-[#17251C] hover:bg-[#EAF7EC]"
              >
                <Store className="w-4 h-4 text-[#087A35]" />
                <span>Storefront Website</span>
              </Link>
              <Link
                to="/admin/settings"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-[8px] text-[#17251C] hover:bg-[#EAF7EC]"
              >
                <Settings className="w-4 h-4 text-[#087A35]" />
                <span>Store Settings</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setProfileOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[8px] text-[#64748B] hover:bg-[#F7FAF7] text-left"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset Demo Data</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
