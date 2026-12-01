import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  ShoppingBag,
  Truck,
  Heart,
  MapPin,
  CreditCard,
  LogOut,
  Plus,
  Trash2,
  Eye,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAgriMart } from '../../contexts/AgriMartContext';
import { formatPKR, formatDate, cn, generateId } from '../../lib/utils';
import { Order } from '../../types';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { FormInput } from '../../components/forms/FormInput';
import { ProductGrid } from '../../components/store/ProductGrid';
import { EmptyState } from '../../components/ui/EmptyState';

type AccountTab =
  | 'dashboard'
  | 'profile'
  | 'orders'
  | 'tracking'
  | 'wishlist'
  | 'addresses'
  | 'payments';

export const CustomerDashboardPage: React.FC = () => {
  const { user, orders, products, wishlist, updateUserProfile, logoutUser } = useAgriMart();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const tabParam = (searchParams.get('tab') as AccountTab) || 'dashboard';
  const [activeTab, setActiveTab] = useState<AccountTab>(tabParam);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [trackingInput, setTrackingInput] = useState('');

  // Profile form state
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
    city: user?.city || '',
    address: user?.address || '',
  });

  // New Address Modal
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [newAddress, setNewAddress] = useState({ label: '', city: '', address: '', phone: '' });

  useEffect(() => {
    setActiveTab((searchParams.get('tab') as AccountTab) || 'dashboard');
  }, [searchParams]);

  if (!user) {
    return (
      <div className="bg-[#F7FAF7] min-h-[70vh] py-16 px-4">
        <div className="max-w-lg mx-auto">
          <EmptyState
            title="Sign in to view your account"
            description="Access your order history, live delivery tracking, saved wishlist, and farm delivery addresses."
            actionLabel="Sign In"
            onAction={() => navigate('/login')}
          />
        </div>
      </div>
    );
  }

  const myOrders = orders.filter(
    (o) => o.customerId === user.id || o.email.toLowerCase() === user.email.toLowerCase()
  );
  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));
  const totalSpent = myOrders.reduce((s, o) => s + o.total, 0);
  const activeOrders = myOrders.filter(
    (o) => o.status === 'Pending' || o.status === 'Processing'
  ).length;

  const trackedOrder =
    myOrders.find((o) =>
      o.orderNumber.toLowerCase().includes(trackingInput.trim().toLowerCase())
    ) || myOrders[0];

  const handleTabSwitch = (tab: AccountTab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile(profileForm);
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddress.label || !newAddress.address) {
      toast.error('Please enter address label and street details.');
      return;
    }
    updateUserProfile({
      addresses: [
        ...user.addresses,
        {
          id: generateId('ADDR'),
          label: newAddress.label,
          city: newAddress.city || user.city,
          address: newAddress.address,
          phone: newAddress.phone || user.phone,
          isDefault: false,
        },
      ],
    });
    setNewAddress({ label: '', city: '', address: '', phone: '' });
    setAddressModalOpen(false);
  };

  const sidebarItems: { id: AccountTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'orders', label: 'My Orders', icon: ShoppingBag },
    { id: 'tracking', label: 'Order Tracking', icon: Truck },
    { id: 'wishlist', label: 'Wishlist', icon: Heart },
    { id: 'addresses', label: 'Addresses', icon: MapPin },
    { id: 'payments', label: 'Payment History', icon: CreditCard },
  ];

  const trackingSteps = ['Pending', 'Processing', 'Delivered'];

  return (
    <div className="bg-[#F7FAF7] min-h-screen py-8">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Customer Sidebar */}
          <aside className="lg:col-span-3 bg-white border border-[#E5E7EB] rounded-[14px] p-4 space-y-4">
            <div className="p-3 rounded-[12px] bg-[#EAF7EC] border border-[#BBF7D0]">
              <p className="text-base font-extrabold text-[#064E2B]">{user.name}</p>
              <p className="text-xs text-[#087A35] truncate">{user.email}</p>
            </div>

            <nav className="space-y-1">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleTabSwitch(item.id)}
                    className={cn(
                      'w-full flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] text-sm font-semibold transition-colors text-left',
                      isActive
                        ? 'bg-[#087A35] text-white'
                        : 'text-[#17251C] hover:bg-[#EAF7EC] hover:text-[#087A35]'
                    )}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  logoutUser();
                  navigate('/');
                }}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] text-sm font-semibold text-[#DC2626] hover:bg-red-50 transition-colors text-left"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Logout</span>
              </button>
            </nav>
          </aside>

          {/* Main Content */}
          <div className="lg:col-span-9 space-y-6">
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-6">
                  <h1 className="text-2xl font-extrabold text-[#17251C]">
                    Hello, {user.name}
                  </h1>
                  <p className="text-sm text-[#64748B] mt-1">
                    Manage your orders, track deliveries, and update your farm delivery addresses.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-5">
                    <p className="text-xs font-semibold text-[#64748B]">Total Orders</p>
                    <p className="text-2xl font-extrabold text-[#17251C] mt-1 tabular-nums">
                      {myOrders.length}
                    </p>
                  </div>
                  <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-5">
                    <p className="text-xs font-semibold text-[#64748B]">Active Deliveries</p>
                    <p className="text-2xl font-extrabold text-[#087A35] mt-1 tabular-nums">
                      {activeOrders}
                    </p>
                  </div>
                  <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-5">
                    <p className="text-xs font-semibold text-[#64748B]">Total Spent</p>
                    <p className="text-2xl font-extrabold text-[#17251C] mt-1 tabular-nums">
                      {formatPKR(totalSpent)}
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-[#17251C]">Recent Orders</h2>
                    <button
                      type="button"
                      onClick={() => handleTabSwitch('orders')}
                      className="text-sm font-semibold text-[#087A35] hover:underline"
                    >
                      View All
                    </button>
                  </div>
                  {myOrders.length === 0 ? (
                    <p className="text-sm text-[#64748B]">No orders placed yet.</p>
                  ) : (
                    <div className="divide-y divide-[#E5E7EB]">
                      {myOrders.slice(0, 4).map((o) => (
                        <div
                          key={o.id}
                          className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm"
                        >
                          <div>
                            <p className="font-bold text-[#17251C] font-mono">{o.orderNumber}</p>
                            <p className="text-xs text-[#64748B]">{formatDate(o.createdAt)}</p>
                          </div>
                          <StatusBadge status={o.status} />
                          <div className="flex items-center gap-3">
                            <span className="font-bold text-[#087A35] tabular-nums">
                              {formatPKR(o.total)}
                            </span>
                            <button
                              type="button"
                              onClick={() => setSelectedOrder(o)}
                              className="px-3 py-1.5 rounded-[8px] border border-[#E5E7EB] text-xs font-semibold hover:bg-[#F7FAF7]"
                            >
                              Details
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'profile' && (
              <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-6 space-y-5">
                <h2 className="text-xl font-bold text-[#17251C]">My Profile</h2>
                <form onSubmit={handleSaveProfile} className="space-y-4 max-w-2xl">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormInput
                      label="Full Name"
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      required
                    />
                    <FormInput
                      label="Phone Number"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormInput
                      label="Email Address"
                      type="email"
                      value={profileForm.email}
                      onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                      required
                    />
                    <FormInput
                      label="City"
                      value={profileForm.city}
                      onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                      required
                    />
                  </div>
                  <FormInput
                    label="Primary Address"
                    value={profileForm.address}
                    onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                    required
                  />
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-[10px] bg-[#087A35] hover:bg-[#064E2B] text-white text-sm font-semibold"
                  >
                    Save Changes
                  </button>
                </form>
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-6 space-y-4">
                <h2 className="text-xl font-bold text-[#17251C]">My Orders</h2>
                {myOrders.length === 0 ? (
                  <EmptyState
                    title="No orders yet"
                    description="Start shopping for seeds, fertilizers, and sprays."
                    actionLabel="Browse Shop"
                    onAction={() => navigate('/shop')}
                  />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm min-w-[560px]">
                      <thead>
                        <tr className="border-b border-[#E5E7EB] text-xs text-[#64748B]">
                          <th className="py-2.5 px-3">Order #</th>
                          <th className="py-2.5 px-3">Date</th>
                          <th className="py-2.5 px-3">Items</th>
                          <th className="py-2.5 px-3">Status</th>
                          <th className="py-2.5 px-3 text-right">Total</th>
                          <th className="py-2.5 px-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E7EB]">
                        {myOrders.map((o) => (
                          <tr key={o.id}>
                            <td className="py-3 px-3 font-mono font-bold">{o.orderNumber}</td>
                            <td className="py-3 px-3 text-[#64748B]">{formatDate(o.createdAt)}</td>
                            <td className="py-3 px-3">{o.items.length} item(s)</td>
                            <td className="py-3 px-3">
                              <StatusBadge status={o.status} />
                            </td>
                            <td className="py-3 px-3 text-right font-bold tabular-nums">
                              {formatPKR(o.total)}
                            </td>
                            <td className="py-3 px-3 text-right">
                              <button
                                type="button"
                                onClick={() => setSelectedOrder(o)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] border border-[#E5E7EB] text-xs font-semibold hover:bg-[#EAF7EC]"
                              >
                                <Eye className="w-3.5 h-3.5" /> View
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'tracking' && (
              <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-[#17251C]">Order Tracking</h2>
                    <p className="text-sm text-[#64748B]">
                      Enter an Order # (e.g., #ORD-1024) to check real-time dispatch status.
                    </p>
                  </div>
                  <input
                    type="text"
                    value={trackingInput}
                    onChange={(e) => setTrackingInput(e.target.value)}
                    placeholder="Search Order #..."
                    className="h-10 px-3.5 rounded-[10px] border border-[#E5E7EB] text-sm outline-none focus:border-[#087A35]"
                  />
                </div>

                {trackedOrder ? (
                  <div className="p-5 rounded-[12px] bg-[#F7FAF7] border border-[#E5E7EB] space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-mono font-bold text-base text-[#17251C]">
                          {trackedOrder.orderNumber}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          Destination: {trackedOrder.address}, {trackedOrder.city}
                        </p>
                      </div>
                      <StatusBadge status={trackedOrder.status} />
                    </div>

                    {trackedOrder.status === 'Cancelled' ? (
                      <p className="text-sm font-semibold text-[#DC2626]">
                        This order has been cancelled.
                      </p>
                    ) : (
                      <div className="grid grid-cols-3 gap-3">
                        {trackingSteps.map((step, idx) => {
                          const currentStepIdx = trackingSteps.indexOf(trackedOrder.status);
                          const completed = idx <= currentStepIdx;
                          return (
                            <div
                              key={step}
                              className={cn(
                                'p-3 rounded-[10px] border text-center',
                                completed
                                  ? 'bg-[#EAF7EC] border-[#087A35] text-[#064E2B]'
                                  : 'bg-white border-[#E5E7EB] text-[#64748B]'
                              )}
                            >
                              <p className="text-xs font-bold">
                                0{idx + 1}. {step}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-[#64748B]">No order available to track.</p>
                )}
              </div>
            )}

            {activeTab === 'wishlist' && (
              <div className="space-y-4">
                <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-5 flex items-center justify-between">
                  <h2 className="text-xl font-bold text-[#17251C]">My Wishlist</h2>
                  <span className="text-sm text-[#64748B] tabular-nums">
                    {wishlistProducts.length} Saved Items
                  </span>
                </div>
                <ProductGrid
                  products={wishlistProducts}
                  columns={3}
                  emptyTitle="Your wishlist is empty"
                  emptyDescription="Click the heart icon on any seed, fertilizer, or spray to save it for later."
                  onResetFilters={() => navigate('/shop')}
                />
              </div>
            )}

            {activeTab === 'addresses' && (
              <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-[#17251C]">Saved Delivery Addresses</h2>
                  <button
                    type="button"
                    onClick={() => setAddressModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] bg-[#087A35] text-white text-sm font-semibold hover:bg-[#064E2B]"
                  >
                    <Plus className="w-4 h-4" /> Add Address
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {user.addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="p-4 rounded-[12px] border border-[#E5E7EB] bg-[#F7FAF7] flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-bold text-[#17251C]">{addr.label}</p>
                          {addr.isDefault && (
                            <span className="text-xs font-semibold text-[#087A35]">Default</span>
                          )}
                        </div>
                        <p className="text-sm text-[#64748B] mt-1">
                          {addr.address}, {addr.city}
                        </p>
                        <p className="text-xs text-[#64748B] mt-1 tabular-nums">{addr.phone}</p>
                      </div>
                      {!addr.isDefault && (
                        <button
                          type="button"
                          onClick={() =>
                            updateUserProfile({
                              addresses: user.addresses.filter((a) => a.id !== addr.id),
                            })
                          }
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#DC2626] self-start hover:underline"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Remove
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'payments' && (
              <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-6 space-y-4">
                <h2 className="text-xl font-bold text-[#17251C]">Payment History</h2>
                <div className="divide-y divide-[#E5E7EB]">
                  {myOrders.map((o) => (
                    <div
                      key={o.id}
                      className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm"
                    >
                      <div>
                        <p className="font-bold text-[#17251C]">
                          {o.orderNumber} · {o.paymentMethod}
                        </p>
                        <p className="text-xs text-[#64748B]">{formatDate(o.createdAt)}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <StatusBadge status={o.paymentStatus} />
                        <span className="font-bold text-[#17251C] tabular-nums">
                          {formatPKR(o.total)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Order Details Modal */}
      <Modal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        title={`Order ${selectedOrder?.orderNumber || ''}`}
        subtitle={selectedOrder ? `Placed on ${formatDate(selectedOrder.createdAt)}` : undefined}
      >
        {selectedOrder && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <StatusBadge status={selectedOrder.status} />
              <span className="font-semibold text-[#64748B]">{selectedOrder.paymentMethod}</span>
            </div>
            <div className="divide-y divide-[#E5E7EB] border border-[#E5E7EB] rounded-[10px]">
              {selectedOrder.items.map((item) => (
                <div key={item.productId} className="p-3 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-[#17251C]">{item.productName}</p>
                    <p className="text-xs text-[#64748B] tabular-nums">
                      {item.quantity} × {formatPKR(item.unitPrice)}
                    </p>
                  </div>
                  <span className="font-bold tabular-nums">{formatPKR(item.subtotal)}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between font-extrabold text-base pt-2 border-t border-[#E5E7EB]">
              <span>Grand Total</span>
              <span className="text-[#087A35] tabular-nums">{formatPKR(selectedOrder.total)}</span>
            </div>
            <Link
              to="/shop"
              onClick={() => setSelectedOrder(null)}
              className="block w-full py-2.5 text-center rounded-[10px] bg-[#087A35] text-white font-semibold"
            >
              Reorder Products
            </Link>
          </div>
        )}
      </Modal>

      {/* Add Address Modal */}
      <Modal
        isOpen={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
        title="Add Delivery Address"
      >
        <form onSubmit={handleAddAddress} className="space-y-4">
          <FormInput
            label="Address Label"
            placeholder="e.g., Farm Godown / Home"
            required
            value={newAddress.label}
            onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
          />
          <FormInput
            label="City / Tehsil"
            placeholder="e.g., Okara"
            required
            value={newAddress.city}
            onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
          />
          <FormInput
            label="Full Address"
            placeholder="Chak / Street / Landmark"
            required
            value={newAddress.address}
            onChange={(e) => setNewAddress({ ...newAddress, address: e.target.value })}
          />
          <FormInput
            label="Contact Phone"
            placeholder="+92 300 1234567"
            required
            value={newAddress.phone}
            onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-[10px] bg-[#087A35] text-white text-sm font-semibold hover:bg-[#064E2B]"
          >
            Save Address
          </button>
        </form>
      </Modal>
    </div>
  );
};
