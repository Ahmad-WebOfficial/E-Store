import React, { useState, useMemo } from 'react';
import {
  Search,
  Trash2,
  Printer,
  PauseCircle,
  PlayCircle,
  Banknote,
  CreditCard,
  ShoppingCart,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAgriMart } from '../../contexts/AgriMartContext';
import { Order } from '../../types';
import { formatPKR } from '../../lib/utils';
import { QuantitySelector } from '../../components/ui/QuantitySelector';
import { AgriImage } from '../../components/ui/AgriImage';
import { Modal } from '../../components/ui/Modal';

export const AdminPosPage: React.FC = () => {
  const {
    products,
    settings,
    heldPosSales,
    completePosSale,
    holdPosSale,
    resumePosSale,
    deleteHeldPosSale,
  } = useAgriMart();

  const [category, setCategory] = useState<'All' | 'Seeds' | 'Fertilizers' | 'Sprays'>('All');
  const [search, setSearch] = useState('');
  const [posCart, setPosCart] = useState<{ productId: string; quantity: number }[]>([]);
  const [discount, setDiscount] = useState<number>(0);
  const [customerName, setCustomerName] = useState('Walk-in Customer');
  const [paymentMethod, setPaymentMethod] = useState<'Cash (POS)' | 'Card (POS)'>('Cash (POS)');
  const [heldModalOpen, setHeldModalOpen] = useState(false);
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);

  const availableProducts = useMemo(() => {
    return products
      .filter((p) => p.status !== 'Draft')
      .filter((p) => (category === 'All' ? true : p.category === category))
      .filter((p) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      });
  }, [products, category, search]);

  const addPosItem = (productId: string) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod || prod.stockQuantity <= 0) {
      toast.error('Product is out of stock');
      return;
    }
    setPosCart((prev) => {
      const existing = prev.find((i) => i.productId === productId);
      if (existing) {
        if (existing.quantity >= prod.stockQuantity) {
          toast.warning('Max available stock reached');
          return prev;
        }
        return prev.map((i) =>
          i.productId === productId ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { productId, quantity: 1 }];
    });
  };

  const updatePosQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      setPosCart((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    setPosCart((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, quantity: qty } : i))
    );
  };

  const subtotal = posCart.reduce((sum, item) => {
    const p = products.find((pr) => pr.id === item.productId);
    return sum + (p ? p.sellingPrice * item.quantity : 0);
  }, 0);
  const taxAmount = Math.round(((subtotal - discount) * settings.taxRatePercent) / 100);
  const grandTotal = Math.max(0, subtotal - discount + taxAmount);

  const handleCheckout = () => {
    if (posCart.length === 0) {
      toast.error('Add items to the POS cart first.');
      return;
    }
    const order = completePosSale({
      items: posCart,
      discount,
      paymentMethod,
      customerName,
    });
    setReceiptOrder(order);
    setPosCart([]);
    setDiscount(0);
    setCustomerName('Walk-in Customer');
  };

  const handleHoldSale = () => {
    if (posCart.length === 0) {
      toast.error('Nothing in cart to hold.');
      return;
    }
    holdPosSale({
      label: customerName || 'Counter Hold',
      items: posCart,
      discount,
      customerName,
    });
    setPosCart([]);
    setDiscount(0);
  };

  const handleResume = (id: string) => {
    const held = resumePosSale(id);
    if (held) {
      setPosCart(held.items);
      setDiscount(held.discount);
      setCustomerName(held.customerName);
      setHeldModalOpen(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#17251C]">AgriMart POS Terminal</h1>
          <p className="text-xs text-[#64748B]">
            Fast retail counter billing · Live stock deduction
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setHeldModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] border border-[#E5E7EB] bg-white text-xs font-bold text-[#17251C] hover:bg-[#EAF7EC]"
          >
            <PlayCircle className="w-4 h-4 text-[#087A35]" />
            <span>Held Sales ({heldPosSales.length})</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left & Center: Categories, Search & Product Grid */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-4">
          <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-4 flex flex-col sm:flex-row gap-3">
            <div className="flex items-center gap-1.5 flex-wrap">
              {(['All', 'Seeds', 'Fertilizers', 'Sprays'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-2 rounded-[8px] text-xs font-semibold transition-colors ${
                    category === cat
                      ? 'bg-[#087A35] text-white'
                      : 'bg-[#F7FAF7] text-[#17251C] hover:bg-[#EAF7EC]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Scan SKU or search product..."
                className="w-full h-9 pl-9 pr-3 text-sm border border-[#E5E7EB] rounded-[8px] outline-none focus:border-[#087A35]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3.5">
            {availableProducts.map((p) => {
              const out = p.stockQuantity <= 0;
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={out}
                  onClick={() => addPosItem(p.id)}
                  className="bg-white border border-[#E5E7EB] rounded-[12px] p-3 text-left flex flex-col justify-between hover:border-[#087A35] hover:shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  <div>
                    <div className="aspect-square rounded-[8px] bg-[#F7FAF7] p-2 mb-2 flex items-center justify-center">
                      <AgriImage
                        src={p.images[0]}
                        alt={p.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <p className="text-xs font-bold text-[#17251C] line-clamp-2 min-h-[2rem]">
                      {p.name}
                    </p>
                    <p className="text-[11px] text-[#64748B] mt-0.5 tabular-nums">
                      Stock: {p.stockQuantity} {p.unit}
                    </p>
                  </div>
                  <p className="text-sm font-extrabold text-[#087A35] mt-2 tabular-nums">
                    {formatPKR(p.sellingPrice)}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Cart & Checkout Panel */}
        <aside className="lg:col-span-5 xl:col-span-4 bg-white border border-[#E5E7EB] rounded-[14px] p-5 space-y-4 sticky top-20">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
            <h2 className="text-base font-bold text-[#17251C] flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-[#087A35]" />
              <span>Current Bill</span>
            </h2>
            {posCart.length > 0 && (
              <button
                type="button"
                onClick={() => setPosCart([])}
                className="text-xs font-semibold text-[#DC2626] hover:underline"
              >
                Clear Cart
              </button>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-1">
              Customer Name
            </label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full h-9 px-3 text-sm border border-[#E5E7EB] rounded-[8px] outline-none focus:border-[#087A35]"
            />
          </div>

          <div className="max-h-60 overflow-y-auto divide-y divide-[#E5E7EB]">
            {posCart.length === 0 ? (
              <p className="py-8 text-center text-xs text-[#64748B]">
                Click products on the left to add them to the counter bill.
              </p>
            ) : (
              posCart.map((item) => {
                const p = products.find((pr) => pr.id === item.productId);
                if (!p) return null;
                return (
                  <div key={p.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#17251C] truncate">{p.name}</p>
                      <p className="text-[11px] text-[#64748B] tabular-nums">
                        {formatPKR(p.sellingPrice)} × {item.quantity}
                      </p>
                    </div>
                    <QuantitySelector
                      size="sm"
                      value={item.quantity}
                      max={p.stockQuantity}
                      onChange={(q) => updatePosQty(p.id, q)}
                    />
                    <button
                      type="button"
                      onClick={() => updatePosQty(p.id, 0)}
                      aria-label="Remove item"
                      className="text-[#64748B] hover:text-[#DC2626]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Discount & Totals */}
          <div className="pt-3 border-t border-[#E5E7EB] space-y-2 text-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[#64748B]">Discount (PKR)</span>
              <input
                type="number"
                min={0}
                value={discount}
                onChange={(e) => setDiscount(Math.max(0, Number(e.target.value)))}
                className="w-28 h-8 px-2 text-right text-sm border border-[#E5E7EB] rounded-[6px] tabular-nums"
              />
            </div>
            <div className="flex justify-between text-[#64748B]">
              <span>Subtotal</span>
              <span className="font-semibold text-[#17251C] tabular-nums">
                {formatPKR(subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-[#64748B]">
              <span>Tax ({settings.taxRatePercent}%)</span>
              <span className="font-semibold text-[#17251C] tabular-nums">
                {formatPKR(taxAmount)}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#E5E7EB] text-base font-extrabold text-[#17251C]">
              <span>Grand Total</span>
              <span className="text-[#087A35] tabular-nums">{formatPKR(grandTotal)}</span>
            </div>
          </div>

          {/* Payment Method */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPaymentMethod('Cash (POS)')}
              className={`py-2 px-3 rounded-[8px] border text-xs font-semibold flex items-center justify-center gap-1.5 ${
                paymentMethod === 'Cash (POS)'
                  ? 'border-[#087A35] bg-[#EAF7EC] text-[#064E2B]'
                  : 'border-[#E5E7EB] text-[#64748B]'
              }`}
            >
              <Banknote className="w-4 h-4" /> Cash
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod('Card (POS)')}
              className={`py-2 px-3 rounded-[8px] border text-xs font-semibold flex items-center justify-center gap-1.5 ${
                paymentMethod === 'Card (POS)'
                  ? 'border-[#087A35] bg-[#EAF7EC] text-[#064E2B]'
                  : 'border-[#E5E7EB] text-[#64748B]'
              }`}
            >
              <CreditCard className="w-4 h-4" /> Card
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handleHoldSale}
              className="py-2.5 px-3 rounded-[10px] border border-[#E5E7EB] text-xs font-semibold text-[#17251C] hover:bg-[#F7FAF7] flex items-center justify-center gap-1"
            >
              <PauseCircle className="w-4 h-4" /> Hold
            </button>
            <button
              type="button"
              onClick={handleCheckout}
              className="col-span-2 py-2.5 px-4 rounded-[10px] bg-[#087A35] hover:bg-[#064E2B] text-white text-sm font-semibold transition-colors"
            >
              Complete &amp; Print
            </button>
          </div>
        </aside>
      </div>

      {/* Held Sales Modal */}
      <Modal
        isOpen={heldModalOpen}
        onClose={() => setHeldModalOpen(false)}
        title="Held POS Bills"
      >
        {heldPosSales.length === 0 ? (
          <p className="text-sm text-[#64748B] py-4 text-center">No held sales available.</p>
        ) : (
          <div className="divide-y divide-[#E5E7EB]">
            {heldPosSales.map((h) => (
              <div key={h.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                <div>
                  <p className="font-bold text-[#17251C]">{h.label}</p>
                  <p className="text-xs text-[#64748B]">
                    {h.items.length} item(s) · Held at {h.createdAt}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleResume(h.id)}
                    className="px-3 py-1.5 rounded-[8px] bg-[#087A35] text-white text-xs font-semibold"
                  >
                    Resume
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteHeldPosSale(h.id)}
                    className="px-2.5 py-1.5 rounded-[8px] border border-[#E5E7EB] text-xs text-[#DC2626]"
                  >
                    Discard
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* POS Receipt Modal */}
      <Modal
        isOpen={!!receiptOrder}
        onClose={() => setReceiptOrder(null)}
        title={`POS Receipt ${receiptOrder?.orderNumber || ''}`}
        size="sm"
      >
        {receiptOrder && (
          <div className="space-y-4 text-sm font-mono">
            <div className="text-center border-b border-dashed border-[#E5E7EB] pb-3">
              <p className="text-base font-extrabold">{settings.businessName}</p>
              <p className="text-xs text-[#64748B]">{settings.phone}</p>
              <p className="text-xs text-[#64748B]">Customer: {receiptOrder.customerName}</p>
            </div>
            <div className="space-y-1.5">
              {receiptOrder.items.map((i) => (
                <div key={i.productId} className="flex justify-between text-xs">
                  <span>
                    {i.quantity}× {i.productName}
                  </span>
                  <span>{formatPKR(i.subtotal)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-dashed border-[#E5E7EB] pt-3 space-y-1 text-xs">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatPKR(receiptOrder.subtotal)}</span>
              </div>
              {receiptOrder.discount > 0 && (
                <div className="flex justify-between">
                  <span>Discount</span>
                  <span>-{formatPKR(receiptOrder.discount)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-sm pt-1">
                <span>TOTAL ({receiptOrder.paymentMethod})</span>
                <span>{formatPKR(receiptOrder.total)}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="w-full py-2.5 rounded-[10px] bg-[#087A35] text-white font-sans font-semibold flex items-center justify-center gap-2 no-print"
            >
              <Printer className="w-4 h-4" /> Print Receipt
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
};
