import React, { useState, useMemo } from 'react';
import { Eye, Printer, Search } from 'lucide-react';
import { useAgriMart } from '../../contexts/AgriMartContext';
import { Order, OrderStatus } from '../../types';
import { formatPKR, formatDate } from '../../lib/utils';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';

export const AdminOrdersPage: React.FC = () => {
  const { orders, updateOrderStatus, settings } = useAgriMart();
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filteredOrders = useMemo(() => {
    return orders
      .filter((o) => (statusFilter === 'All' ? true : o.status === statusFilter))
      .filter((o) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          o.orderNumber.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.city.toLowerCase().includes(q)
        );
      });
  }, [orders, statusFilter, search]);

  const statuses: ('All' | OrderStatus)[] = ['All', 'Pending', 'Processing', 'Delivered', 'Cancelled'];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#17251C]">Orders Management</h1>
        <p className="text-sm text-[#64748B]">
          Track online &amp; POS orders, update dispatch statuses, and print customer invoices
        </p>
      </div>

      {/* Status Tabs & Search */}
      <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {statuses.map((st) => {
            const count =
              st === 'All' ? orders.length : orders.filter((o) => o.status === st).length;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-2 rounded-[8px] text-xs font-semibold transition-colors tabular-nums ${
                  statusFilter === st
                    ? 'bg-[#087A35] text-white'
                    : 'bg-[#F7FAF7] text-[#64748B] hover:text-[#17251C]'
                }`}
              >
                {st} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, customer, city..."
            className="w-full h-9 pl-9 pr-3 text-sm border border-[#E5E7EB] rounded-[8px] outline-none focus:border-[#087A35]"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white border border-[#E5E7EB] rounded-[14px] overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[820px]">
          <thead className="bg-[#F7FAF7] border-b border-[#E5E7EB] text-xs text-[#64748B]">
            <tr>
              <th className="py-3 px-4">Order #</th>
              <th className="py-3 px-4">Customer</th>
              <th className="py-3 px-4">Channel</th>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4 text-right">Amount</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Update Status</th>
              <th className="py-3 px-4 text-right">Invoice</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {filteredOrders.map((o) => (
              <tr key={o.id} className="hover:bg-[#F7FAF7]">
                <td className="py-3 px-4 font-mono font-bold text-[#087A35]">{o.orderNumber}</td>
                <td className="py-3 px-4">
                  <p className="font-semibold text-[#17251C]">{o.customerName}</p>
                  <p className="text-xs text-[#64748B]">
                    {o.city} · {o.phone}
                  </p>
                </td>
                <td className="py-3 px-4 text-xs font-semibold text-[#64748B]">{o.source}</td>
                <td className="py-3 px-4 text-xs text-[#64748B]">{formatDate(o.createdAt)}</td>
                <td className="py-3 px-4 text-right font-bold tabular-nums">
                  {formatPKR(o.total)}
                </td>
                <td className="py-3 px-4">
                  <StatusBadge status={o.status} />
                </td>
                <td className="py-3 px-4">
                  <select
                    value={o.status}
                    onChange={(e) => updateOrderStatus(o.id, e.target.value as OrderStatus)}
                    aria-label={`Change status for ${o.orderNumber}`}
                    className="h-8 px-2 text-xs font-semibold border border-[#E5E7EB] rounded-[6px] bg-white outline-none focus:border-[#087A35]"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </td>
                <td className="py-3 px-4 text-right">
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

      {/* Invoice Print Modal */}
      <Modal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        title={`Order Invoice ${selectedOrder?.orderNumber || ''}`}
      >
        {selectedOrder && (
          <div className="space-y-4 text-sm">
            <div className="flex items-start justify-between p-4 rounded-[10px] bg-[#F7FAF7] border border-[#E5E7EB]">
              <div>
                <p className="font-extrabold text-base text-[#064E2B]">{settings.businessName}</p>
                <p className="text-xs text-[#64748B]">{settings.address}</p>
                <p className="text-xs text-[#64748B]">{settings.phone}</p>
              </div>
              <div className="text-right">
                <StatusBadge status={selectedOrder.status} />
                <p className="text-xs text-[#64748B] mt-1">{formatDate(selectedOrder.createdAt)}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="text-[#64748B]">Customer</p>
                <p className="font-bold text-[#17251C]">{selectedOrder.customerName}</p>
                <p className="text-[#64748B]">{selectedOrder.phone}</p>
              </div>
              <div>
                <p className="text-[#64748B]">Shipping Address</p>
                <p className="font-semibold text-[#17251C]">
                  {selectedOrder.address}, {selectedOrder.city}
                </p>
              </div>
            </div>

            <div className="border border-[#E5E7EB] rounded-[10px] divide-y divide-[#E5E7EB]">
              {selectedOrder.items.map((item) => (
                <div key={item.productId} className="p-3 flex items-center justify-between">
                  <div>
                    <p className="font-semibold">{item.productName}</p>
                    <p className="text-xs text-[#64748B] tabular-nums">
                      {item.quantity} × {formatPKR(item.unitPrice)}
                    </p>
                  </div>
                  <span className="font-bold tabular-nums">{formatPKR(item.subtotal)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-1 text-xs pt-2 border-t border-[#E5E7EB] tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Subtotal</span>
                <span>{formatPKR(selectedOrder.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Shipping</span>
                <span>{formatPKR(selectedOrder.shippingCost)}</span>
              </div>
              {selectedOrder.discount > 0 && (
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Discount</span>
                  <span>-{formatPKR(selectedOrder.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-extrabold pt-2 border-t border-[#E5E7EB]">
                <span>Total ({selectedOrder.paymentMethod})</span>
                <span className="text-[#087A35]">{formatPKR(selectedOrder.total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="w-full py-2.5 rounded-[10px] bg-[#087A35] text-white font-semibold flex items-center justify-center gap-2 no-print"
            >
              <Printer className="w-4 h-4" /> Print Invoice
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
};
