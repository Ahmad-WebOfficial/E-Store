import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Truck, ShieldCheck, ArrowRight } from 'lucide-react';
import { useAgriMart } from '../../contexts/AgriMartContext';
import { formatPKR } from '../../lib/utils';
import { Order } from '../../types';
import { Breadcrumbs } from '../../components/ui/Breadcrumbs';
import { FormInput } from '../../components/forms/FormInput';
import { EmptyState } from '../../components/ui/EmptyState';
import { AgriImage } from '../../components/ui/AgriImage';

const checkoutSchema = z.object({
  customerName: z.string().min(3, 'Full name is required (min 3 characters)'),
  phone: z.string().min(10, 'Valid Pakistani phone number is required'),
  email: z.string().email('Enter a valid email address'),
  city: z.string().min(2, 'City or Tehsil is required'),
  address: z.string().min(8, 'Complete delivery address is required'),
  notes: z.string().optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    products,
    user,
    cartSubtotal,
    shippingCharge,
    cartGrandTotal,
    placeOnlineOrder,
  } = useAgriMart();
  const navigate = useNavigate();
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: user?.name || '',
      phone: user?.phone || '',
      email: user?.email || '',
      city: user?.city || '',
      address: user?.address || '',
      notes: '',
    },
  });

  const cartItems = cart
    .map((c) => {
      const product = products.find((p) => p.id === c.productId);
      return product ? { ...c, product } : null;
    })
    .filter(Boolean) as { productId: string; quantity: number; product: (typeof products)[number] }[];

  if (placedOrder) {
    return (
      <div className="bg-[#F7FAF7] min-h-screen py-12">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <div className="bg-white border border-[#E5E7EB] rounded-[16px] p-8 text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-[#EAF7EC] text-[#16A34A] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#087A35] uppercase tracking-wide">
                Order Confirmed
              </p>
              <h1 className="text-2xl font-extrabold text-[#17251C] mt-1">
                Order {placedOrder.orderNumber} Placed!
              </h1>
              <p className="text-sm text-[#64748B] mt-2">
                Thank you, {placedOrder.customerName}. Your Cash on Delivery order is being prepared for dispatch to {placedOrder.city}.
              </p>
            </div>

            <div className="bg-[#F7FAF7] border border-[#E5E7EB] rounded-[12px] p-4 text-left text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Payment Method</span>
                <span className="font-semibold text-[#17251C]">{placedOrder.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Delivery Address</span>
                <span className="font-semibold text-[#17251C] text-right max-w-xs">
                  {placedOrder.address}, {placedOrder.city}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E5E7EB]">
                <span className="font-bold text-[#17251C]">Payable on Delivery</span>
                <span className="font-extrabold text-[#087A35] tabular-nums">
                  {formatPKR(placedOrder.total)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                to="/account?tab=tracking"
                className="px-5 py-2.5 rounded-[10px] bg-[#087A35] hover:bg-[#064E2B] text-white text-sm font-semibold inline-flex items-center gap-2"
              >
                <span>Track My Order</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/shop"
                className="px-5 py-2.5 rounded-[10px] border border-[#E5E7EB] text-[#17251C] text-sm font-semibold hover:bg-[#F7FAF7]"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="bg-[#F7FAF7] min-h-screen py-16">
        <div className="max-w-xl mx-auto px-4">
          <EmptyState
            title="Nothing to checkout"
            description="Your shopping cart is currently empty. Add products before checking out."
            actionLabel="Browse Products"
            onAction={() => navigate('/shop')}
          />
        </div>
      </div>
    );
  }

  const onSubmit = (data: CheckoutFormValues) => {
    const order = placeOnlineOrder({
      customerName: data.customerName,
      phone: data.phone,
      email: data.email,
      city: data.city,
      address: data.address,
      notes: data.notes,
    });
    setPlacedOrder(order);
  };

  return (
    <div className="bg-[#F7FAF7] min-h-screen py-8">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 space-y-6">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Cart', href: '/cart' },
            { label: 'Checkout' },
          ]}
        />

        <h1 className="text-2xl font-extrabold text-[#17251C]">Checkout</h1>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          {/* Customer Information */}
          <div className="lg:col-span-7 bg-white border border-[#E5E7EB] rounded-[14px] p-6 space-y-5">
            <h2 className="text-lg font-bold text-[#17251C]">Customer &amp; Delivery Details</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput
                label="Full Name"
                placeholder="e.g., Ahmed Raza"
                required
                error={errors.customerName?.message}
                {...register('customerName')}
              />
              <FormInput
                label="Phone Number"
                placeholder="e.g., +92 300 1234567"
                required
                error={errors.phone?.message}
                {...register('phone')}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput
                label="Email Address"
                type="email"
                placeholder="name@example.com"
                required
                error={errors.email?.message}
                {...register('email')}
              />
              <FormInput
                label="City / Tehsil"
                placeholder="e.g., Okara, Sahiwal, Multan"
                required
                error={errors.city?.message}
                {...register('city')}
              />
            </div>

            <FormInput
              label="Complete Address"
              placeholder="Chak / Mouza / Street, Village, District"
              required
              error={errors.address?.message}
              {...register('address')}
            />

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-[#17251C]">
                Delivery Instructions (Optional)
              </label>
              <textarea
                rows={3}
                placeholder="Any landmark or preferred delivery timing..."
                className="w-full px-3.5 py-2.5 text-sm text-[#17251C] bg-white border border-[#E5E7EB] rounded-[10px] outline-none focus:border-[#087A35]"
                {...register('notes')}
              />
            </div>

            {/* Payment Option */}
            <div className="pt-2">
              <h3 className="text-sm font-bold text-[#17251C] mb-3">Payment Method</h3>
              <div className="p-4 rounded-[12px] border-2 border-[#087A35] bg-[#EAF7EC] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[10px] bg-[#087A35] text-white flex items-center justify-center shrink-0">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#064E2B]">Cash on Delivery (COD)</p>
                    <p className="text-xs text-[#17251C]/80">
                      Pay in cash when your certified agri inputs arrive at your doorstep.
                    </p>
                  </div>
                </div>
                <ShieldCheck className="w-5 h-5 text-[#087A35] shrink-0" />
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <aside className="lg:col-span-5 bg-white border border-[#E5E7EB] rounded-[14px] p-6 space-y-5">
            <h2 className="text-lg font-bold text-[#17251C]">Order Summary</h2>
            <div className="divide-y divide-[#E5E7EB] max-h-72 overflow-y-auto pr-1">
              {cartItems.map(({ product, quantity }) => (
                <div key={product.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-[8px] bg-[#F7FAF7] border border-[#E5E7EB] p-1 shrink-0">
                      <AgriImage
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#17251C] truncate">
                        {product.name}
                      </p>
                      <p className="text-xs text-[#64748B] tabular-nums">
                        Qty: {quantity} × {formatPKR(product.sellingPrice)}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-[#17251C] tabular-nums shrink-0">
                    {formatPKR(product.sellingPrice * quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-sm pt-3 border-t border-[#E5E7EB]">
              <div className="flex justify-between text-[#64748B]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#17251C] tabular-nums">
                  {formatPKR(cartSubtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <span>Shipping Charges</span>
                <span className="font-semibold text-[#17251C] tabular-nums">
                  {shippingCharge === 0 ? 'Free' : formatPKR(shippingCharge)}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-[#E5E7EB] text-base font-extrabold text-[#17251C]">
                <span>Grand Total</span>
                <span className="text-[#087A35] tabular-nums">{formatPKR(cartGrandTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-6 rounded-[10px] bg-[#087A35] hover:bg-[#064E2B] text-white text-sm font-semibold transition-colors"
            >
              {isSubmitting ? 'Placing Order...' : 'Place Order (Cash on Delivery)'}
            </button>
          </aside>
        </form>
      </div>
    </div>
  );
};
