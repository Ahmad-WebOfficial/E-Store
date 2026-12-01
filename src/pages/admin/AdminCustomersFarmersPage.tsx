import React, { useState } from 'react';
import { Search, Eye, Banknote } from 'lucide-react';
import { useAgriMart } from '../../contexts/AgriMartContext';
import { Customer, Farmer } from '../../types';
import { formatPKR } from '../../lib/utils';
import { Modal } from '../../components/ui/Modal';
import { StatusBadge } from '../../components/ui/StatusBadge';

export const AdminCustomersPage: React.FC = () => {
  const { customers, orders } = useAgriMart();
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const filtered = customers.filter((c) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q) ||
      c.phone.includes(q)
    );
  });

  const customerOrders = selectedCustomer
    ? orders.filter(
        (o) =>
          o.customerId === selectedCustomer.id ||
          o.email.toLowerCase() === selectedCustomer.email.toLowerCase()
      )
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#17251C]">Customers</h1>
          <p className="text-sm text-[#64748B]">
            Customer profiles, purchase history, and outstanding balances
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers..."
            className="w-full h-10 pl-9 pr-3 text-sm bg-white border border-[#E5E7EB] rounded-[10px] outline-none focus:border-[#087A35]"
          />
        </div>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-[14px] overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[700px]">
          <thead className="bg-[#F7FAF7] border-b border-[#E5E7EB] text-xs text-[#64748B]">
            <tr>
              <th className="py-3 px-4">Customer</th>
              <th className="py-3 px-4">City</th>
              <th className="py-3 px-4 text-right">Orders</th>
              <th className="py-3 px-4 text-right">Total Spent</th>
              <th className="py-3 px-4 text-right">Balance Due</th>
              <th className="py-3 px-4 text-right">Profile</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {filtered.map((c) => (
              <tr key={c.id} className="hover:bg-[#F7FAF7]">
                <td className="py-3 px-4">
                  <p className="font-bold text-[#17251C]">{c.name}</p>
                  <p className="text-xs text-[#64748B]">
                    {c.phone} · {c.email}
                  </p>
                </td>
                <td className="py-3 px-4">{c.city}</td>
                <td className="py-3 px-4 text-right tabular-nums">{c.totalOrders}</td>
                <td className="py-3 px-4 text-right font-bold text-[#087A35] tabular-nums">
                  {formatPKR(c.totalSpent)}
                </td>
                <td className="py-3 px-4 text-right font-semibold tabular-nums">
                  {c.balanceDue > 0 ? (
                    <span className="text-[#DC2626]">{formatPKR(c.balanceDue)}</span>
                  ) : (
                    <span className="text-[#16A34A]">Settled</span>
                  )}
                </td>
                <td className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => setSelectedCustomer(c)}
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

      <Modal
        isOpen={!!selectedCustomer}
        onClose={() => setSelectedCustomer(null)}
        title={selectedCustomer?.name || 'Customer Profile'}
        subtitle={selectedCustomer ? `${selectedCustomer.address} (${selectedCustomer.city})` : undefined}
      >
        {selectedCustomer && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-3 gap-3 p-3 rounded-[10px] bg-[#F7FAF7] border border-[#E5E7EB]">
              <div>
                <p className="text-xs text-[#64748B]">Total Orders</p>
                <p className="font-bold tabular-nums">{selectedCustomer.totalOrders}</p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Lifetime Spent</p>
                <p className="font-bold text-[#087A35] tabular-nums">
                  {formatPKR(selectedCustomer.totalSpent)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Joined</p>
                <p className="font-bold tabular-nums">{selectedCustomer.joinedAt}</p>
              </div>
            </div>

            <h3 className="font-bold text-[#17251C]">Purchase History</h3>
            {customerOrders.length === 0 ? (
              <p className="text-xs text-[#64748B]">No recent order records.</p>
            ) : (
              <div className="divide-y divide-[#E5E7EB] border border-[#E5E7EB] rounded-[10px]">
                {customerOrders.map((o) => (
                  <div key={o.id} className="p-3 flex items-center justify-between">
                    <div>
                      <p className="font-mono font-bold text-[#087A35]">{o.orderNumber}</p>
                      <p className="text-xs text-[#64748B]">{o.paymentMethod}</p>
                    </div>
                    <StatusBadge status={o.status} />
                    <span className="font-bold tabular-nums">{formatPKR(o.total)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export const AdminFarmersPage: React.FC = () => {
  const { farmers, cropPurchases, recordFarmerPayment } = useAgriMart();
  const [search, setSearch] = useState('');
  const [selectedFarmer, setSelectedFarmer] = useState<Farmer | null>(null);

  const filtered = farmers.filter((f) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      f.name.toLowerCase().includes(q) ||
      f.district.toLowerCase().includes(q) ||
      f.phone.includes(q)
    );
  });

  const farmerLedger = selectedFarmer
    ? cropPurchases.filter(
        (cp) =>
          cp.farmerId === selectedFarmer.id ||
          cp.farmerName.toLowerCase() === selectedFarmer.name.toLowerCase()
      )
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#17251C]">Farmers Directory &amp; Ledger</h1>
          <p className="text-sm text-[#64748B]">
            Registered crop suppliers, procurement history, and pending farmer settlements
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search farmers or district..."
            className="w-full h-10 pl-9 pr-3 text-sm bg-white border border-[#E5E7EB] rounded-[10px] outline-none focus:border-[#087A35]"
          />
        </div>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-[14px] overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[760px]">
          <thead className="bg-[#F7FAF7] border-b border-[#E5E7EB] text-xs text-[#64748B]">
            <tr>
              <th className="py-3 px-4">Farmer</th>
              <th className="py-3 px-4">District / Village</th>
              <th className="py-3 px-4">Crops</th>
              <th className="py-3 px-4 text-right">Supplied</th>
              <th className="py-3 px-4 text-right">Total Earned</th>
              <th className="py-3 px-4 text-right">Pending Payable</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {filtered.map((f) => (
              <tr key={f.id} className="hover:bg-[#F7FAF7]">
                <td className="py-3 px-4">
                  <p className="font-bold text-[#17251C]">{f.name}</p>
                  <p className="text-xs text-[#64748B]">{f.phone}</p>
                </td>
                <td className="py-3 px-4">
                  <p className="font-semibold">{f.district}</p>
                  <p className="text-xs text-[#64748B]">{f.village}</p>
                </td>
                <td className="py-3 px-4 text-xs">{f.cropsSupplied.join(', ')}</td>
                <td className="py-3 px-4 text-right tabular-nums">
                  {f.totalSuppliedMaund} Maund
                </td>
                <td className="py-3 px-4 text-right font-bold tabular-nums">
                  {formatPKR(f.totalEarned)}
                </td>
                <td className="py-3 px-4 text-right font-bold tabular-nums">
                  {f.pendingPayment > 0 ? (
                    <span className="text-[#DC2626]">{formatPKR(f.pendingPayment)}</span>
                  ) : (
                    <span className="text-[#16A34A]">Paid</span>
                  )}
                </td>
                <td className="py-3 px-4 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    {f.pendingPayment > 0 && (
                      <button
                        type="button"
                        onClick={() => recordFarmerPayment(f.id, f.pendingPayment, 'Bank Account')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[8px] bg-[#087A35] text-white text-xs font-semibold hover:bg-[#064E2B]"
                      >
                        <Banknote className="w-3.5 h-3.5" /> Pay
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedFarmer(f)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[8px] border border-[#E5E7EB] text-xs font-semibold hover:bg-[#EAF7EC]"
                    >
                      <Eye className="w-3.5 h-3.5" /> Ledger
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={!!selectedFarmer}
        onClose={() => setSelectedFarmer(null)}
        title={`Farmer Account Ledger: ${selectedFarmer?.name || ''}`}
        subtitle={selectedFarmer ? `${selectedFarmer.village}, ${selectedFarmer.district}` : undefined}
      >
        {selectedFarmer && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-3 gap-3 p-3 rounded-[10px] bg-[#EAF7EC] border border-[#BBF7D0]">
              <div>
                <p className="text-xs text-[#064E2B]">Total Supplied</p>
                <p className="font-bold tabular-nums">{selectedFarmer.totalSuppliedMaund} Maund</p>
              </div>
              <div>
                <p className="text-xs text-[#064E2B]">Total Earned</p>
                <p className="font-bold text-[#087A35] tabular-nums">
                  {formatPKR(selectedFarmer.totalEarned)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#064E2B]">Pending Balance</p>
                <p className="font-bold text-[#DC2626] tabular-nums">
                  {formatPKR(selectedFarmer.pendingPayment)}
                </p>
              </div>
            </div>

            <h3 className="font-bold text-[#17251C]">Crop Supply History</h3>
            {farmerLedger.length === 0 ? (
              <p className="text-xs text-[#64748B]">No recent supply invoices found.</p>
            ) : (
              <div className="divide-y divide-[#E5E7EB] border border-[#E5E7EB] rounded-[10px]">
                {farmerLedger.map((cp) => (
                  <div key={cp.id} className="p-3 flex items-center justify-between">
                    <div>
                      <p className="font-mono font-bold text-[#087A35]">{cp.invoiceNumber}</p>
                      <p className="text-xs text-[#64748B]">
                        {cp.cropType} · {cp.quantity} {cp.unit} ({cp.date})
                      </p>
                    </div>
                    <StatusBadge status={cp.paymentStatus} />
                    <span className="font-bold tabular-nums">{formatPKR(cp.cropCost)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
