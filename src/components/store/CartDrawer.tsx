import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { useAgriMart } from '../../contexts/AgriMartContext';
import { formatPKR } from '../../lib/utils';
import { QuantitySelector } from '../ui/QuantitySelector';
import { AgriImage } from '../ui/AgriImage';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    products,
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    updateCartQuantity,
    removeFromCart,
    cartSubtotal,
    shippingCharge,
    cartGrandTotal,
    settings,
  } = useAgriMart();
  const navigate = useNavigate();

  if (!isCartDrawerOpen) return null;

  const cartItems = cart
    .map((c) => {
      const p = products.find((pr) => pr.id === c.productId);
      return p ? { ...c, product: p } : null;
    })
    .filter(Boolean) as { productId: string; quantity: number; product: (typeof products)[number] }[];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]" onClick={() => setIsCartDrawerOpen(false)}>
      <aside
        className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-l border-[#E5E7EB]"
        onClick={(e) => e.stopPropagation()}
        aria-label="Shopping cart drawer"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5E7EB]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[10px] bg-[#EAF7EC] text-[#087A35] flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#17251C]">Shopping Cart</h2>
              <p className="text-xs text-[#64748B] tabular-nums">
                {cartItems.reduce((s, i) => s + i.quantity, 0)} items selected
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsCartDrawerOpen(false)}
            aria-label="Close cart drawer"
            className="w-9 h-9 rounded-[8px] flex items-center justify-center text-[#64748B] hover:bg-[#F7FAF7] hover:text-[#17251C]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <div className="w-14 h-14 rounded-[14px] bg-[#EAF7EC] text-[#087A35] flex items-center justify-center mb-3">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <p className="text-base font-bold text-[#17251C]">Your cart is empty</p>
              <p className="text-sm text-[#64748B] mt-1 max-w-xs">
                Browse certified seeds, fertilizers, and crop sprays to get started.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsCartDrawerOpen(false);
                  navigate('/shop');
                }}
                className="mt-4 px-5 py-2.5 rounded-[10px] bg-[#087A35] text-white text-sm font-semibold hover:bg-[#064E2B] transition-colors"
              >
                Explore Products
              </button>
            </div>
          ) : (
            cartItems.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="flex gap-3.5 p-3 rounded-[12px] border border-[#E5E7EB] bg-white"
              >
                <Link
                  to={`/product/${product.id}`}
                  onClick={() => setIsCartDrawerOpen(false)}
                  className="w-20 h-20 rounded-[8px] bg-[#F7FAF7] p-1.5 flex items-center justify-center shrink-0"
                >
                  <AgriImage
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-contain"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/product/${product.id}`}
                      onClick={() => setIsCartDrawerOpen(false)}
                      className="text-sm font-bold text-[#17251C] hover:text-[#087A35] line-clamp-1"
                    >
                      {product.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id)}
                      aria-label={`Remove ${product.name}`}
                      className="text-[#64748B] hover:text-[#DC2626] transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-[#64748B] mt-0.5">{product.packagingSize}</p>
                  <div className="flex items-center justify-between gap-2 mt-2.5">
                    <QuantitySelector
                      size="sm"
                      value={quantity}
                      max={product.stockQuantity}
                      onChange={(q) => updateCartQuantity(product.id, q)}
                    />
                    <span className="text-sm font-bold text-[#087A35] tabular-nums">
                      {formatPKR(product.sellingPrice * quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cartItems.length > 0 && (
          <div className="border-t border-[#E5E7EB] p-5 bg-[#F7FAF7] space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#64748B]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#17251C] tabular-nums">
                  {formatPKR(cartSubtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <span>Shipping (Free over {formatPKR(settings.freeShippingThreshold)})</span>
                <span className="font-semibold text-[#17251C] tabular-nums">
                  {shippingCharge === 0 ? 'Free' : formatPKR(shippingCharge)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E5E7EB] text-base font-bold text-[#17251C]">
                <span>Grand Total</span>
                <span className="text-[#087A35] tabular-nums">{formatPKR(cartGrandTotal)}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setIsCartDrawerOpen(false);
                  navigate('/cart');
                }}
                className="py-2.5 px-4 rounded-[10px] border border-[#E5E7EB] bg-white text-sm font-semibold text-[#17251C] hover:bg-[#EAF7EC] transition-colors"
              >
                View Cart
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsCartDrawerOpen(false);
                  navigate('/checkout');
                }}
                className="py-2.5 px-4 rounded-[10px] bg-[#087A35] hover:bg-[#064E2B] text-white text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                Checkout <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
