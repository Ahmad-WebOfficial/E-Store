import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ArrowRight, ShoppingBag, ArrowLeft } from 'lucide-react';
import { useAgriMart } from '../../contexts/AgriMartContext';
import { formatPKR } from '../../lib/utils';
import { Breadcrumbs } from '../../components/ui/Breadcrumbs';
import { QuantitySelector } from '../../components/ui/QuantitySelector';
import { EmptyState } from '../../components/ui/EmptyState';
import { AgriImage } from '../../components/ui/AgriImage';

export const CartPage: React.FC = () => {
  const {
    cart,
    products,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    cartSubtotal,
    shippingCharge,
    cartGrandTotal,
    settings,
  } = useAgriMart();
  const navigate = useNavigate();

  const cartItems = cart
    .map((c) => {
      const product = products.find((p) => p.id === c.productId);
      return product ? { ...c, product } : null;
    })
    .filter(Boolean) as { productId: string; quantity: number; product: (typeof products)[number] }[];

  return (
    <div className="bg-[#F7FAF7] min-h-screen py-8">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 space-y-6">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Shopping Cart' }]} />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-extrabold text-[#17251C]">Shopping Cart</h1>
          {cartItems.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-sm font-semibold text-[#DC2626] hover:underline"
            >
              Clear Cart
            </button>
          )}
        </div>

        {cartItems.length === 0 ? (
          <EmptyState
            icon={<ShoppingBag className="w-6 h-6" />}
            title="Your shopping cart is empty"
            description="Add certified seeds, fertilizers, or crop sprays to your cart to proceed with delivery."
            actionLabel="Continue Shopping"
            onAction={() => navigate('/shop')}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Cart Items Table */}
            <div className="lg:col-span-8 bg-white border border-[#E5E7EB] rounded-[14px] overflow-hidden">
              <div className="divide-y divide-[#E5E7EB]">
                {cartItems.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <Link
                        to={`/product/${product.id}`}
                        className="w-20 h-20 rounded-[10px] bg-[#F7FAF7] border border-[#E5E7EB] p-2 flex items-center justify-center shrink-0"
                      >
                        <AgriImage
                          src={product.images[0]}
                          alt={product.name}
                          className="w-full h-full object-contain"
                        />
                      </Link>
                      <div className="min-w-0">
                        <Link
                          to={`/product/${product.id}`}
                          className="text-base font-bold text-[#17251C] hover:text-[#087A35] line-clamp-1"
                        >
                          {product.name}
                        </Link>
                        <p className="text-xs text-[#64748B] mt-0.5">
                          {product.brand} · {product.packagingSize}
                        </p>
                        <p className="text-sm font-semibold text-[#087A35] mt-1 tabular-nums">
                          {formatPKR(product.sellingPrice)} / {product.unit}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-5">
                      <QuantitySelector
                        value={quantity}
                        max={product.stockQuantity}
                        onChange={(q) => updateCartQuantity(product.id, q)}
                      />
                      <div className="text-right min-w-[100px]">
                        <p className="text-base font-bold text-[#17251C] tabular-nums">
                          {formatPKR(product.sellingPrice * quantity)}
                        </p>
                        <p className="text-[11px] text-[#64748B]">Subtotal</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="w-9 h-9 rounded-[8px] border border-[#E5E7EB] flex items-center justify-center text-[#64748B] hover:text-[#DC2626] hover:border-red-200 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-4 sm:p-5 bg-[#F7FAF7] border-t border-[#E5E7EB]">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#087A35] hover:text-[#064E2B]"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Continue Shopping</span>
                </Link>
              </div>
            </div>

            {/* Summary Panel */}
            <aside className="lg:col-span-4 bg-white border border-[#E5E7EB] rounded-[14px] p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#17251C]">Order Summary</h2>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-[#64748B]">
                  <span>Cart Total</span>
                  <span className="font-semibold text-[#17251C] tabular-nums">
                    {formatPKR(cartSubtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#64748B]">
                  <span>Shipping Charges</span>
                  <span className="font-semibold text-[#17251C] tabular-nums">
                    {shippingCharge === 0 ? 'Free Delivery' : formatPKR(shippingCharge)}
                  </span>
                </div>
                {cartSubtotal < settings.freeShippingThreshold && (
                  <p className="text-xs text-[#087A35] bg-[#EAF7EC] p-2.5 rounded-[8px]">
                    Add {formatPKR(settings.freeShippingThreshold - cartSubtotal)} more for free nationwide delivery.
                  </p>
                )}
                <div className="pt-3 border-t border-[#E5E7EB] flex justify-between text-base font-extrabold text-[#17251C]">
                  <span>Grand Total</span>
                  <span className="text-[#087A35] tabular-nums">{formatPKR(cartGrandTotal)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="w-full py-3 px-5 rounded-[10px] bg-[#087A35] hover:bg-[#064E2B] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};
