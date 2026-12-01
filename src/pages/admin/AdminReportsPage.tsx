import React, { useState } from 'react';
import { Download } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useAgriMart } from '../../contexts/AgriMartContext';
import { exportToCSV, formatPKR, formatNumber } from '../../lib/utils';

type ReportTab =
  | 'daily-sales'
  | 'monthly-sales'
  | 'product-performance'
  | 'crop-purchase'
  | 'crop-selling'
  | 'inventory'
  | 'profit-loss'
  | 'expenses';

export const AdminReportsPage: React.FC = () => {
  const { orders, products, cropPurchases, cropSales, cropInventory, transactions } =
    useAgriMart();
  const [activeReport, setActiveReport] = useState<ReportTab>('daily-sales');
  const [fromDate, setFromDate] = useState('2026-11-01');
  const [toDate, setToDate] = useState('2026-11-30');

  const tabs: { id: ReportTab; label: string }[] = [
    { id: 'daily-sales', label: 'Daily Sales' },
    { id: 'monthly-sales', label: 'Monthly Sales' },
    { id: 'product-performance', label: 'Product Performance' },
    { id: 'crop-purchase', label: 'Crop Purchase' },
    { id: 'crop-selling', label: 'Crop Selling' },
    { id: 'inventory', label: 'Inventory' },
    { id: 'profit-loss', label: 'Profit & Loss' },
    { id: 'expenses', label: 'Expense Report' },
  ];

  const handleExportCSV = () => {
    if (activeReport === 'daily-sales' || activeReport === 'monthly-sales') {
      exportToCSV(
        `agrimart-${activeReport}.csv`,
        orders.map((o) => ({
          OrderNumber: o.orderNumber,
          Customer: o.customerName,
          City: o.city,
          Channel: o.source,
          Status: o.status,
          TotalPKR: o.total,
          Date: o.createdAt,
        }))
      );
    } else if (activeReport === 'product-performance') {
      exportToCSV(
        'agrimart-product-performance.csv',
        products.map((p) => ({
          SKU: p.sku,
          Name: p.name,
          Category: p.category,
          Brand: p.brand,
          SellingPricePKR: p.sellingPrice,
          UnitsSold: p.soldCount,
          RevenuePKR: p.soldCount * p.sellingPrice,
          StockRemaining: p.stockQuantity,
        }))
      );
    } else if (activeReport === 'crop-purchase') {
      exportToCSV(
        'agrimart-crop-purchase.csv',
        cropPurchases.map((cp) => ({
          Invoice: cp.invoiceNumber,
          Farmer: cp.farmerName,
          Crop: cp.cropType,
          QuantityKg: cp.quantityInKg,
          TotalAmountPKR: cp.totalAmount,
          PaymentStatus: cp.paymentStatus,
          Date: cp.date,
        }))
      );
    } else if (activeReport === 'crop-selling') {
      exportToCSV(
        'agrimart-crop-selling.csv',
        cropSales.map((cs) => ({
          Invoice: cs.invoiceNumber,
          Buyer: cs.buyerName,
          Crop: cs.cropName,
          QuantityKg: cs.quantityKg,
          GrossPKR: cs.grossAmount,
          NetProfitPKR: cs.netProfit,
          Date: cs.date,
        }))
      );
    } else if (activeReport === 'inventory') {
      exportToCSV(
        'agrimart-inventory.csv',
        cropInventory.map((c) => ({
          Crop: c.cropName,
          QuantityKg: c.quantityKg,
          AvgCostPerKg: c.avgPurchaseRatePerKg,
          Warehouse: c.warehouse,
          LastUpdated: c.lastUpdated,
        }))
      );
    } else {
      exportToCSV(
        `agrimart-${activeReport}.csv`,
        transactions.map((t) => ({
          Date: t.date,
          Type: t.type,
          Account: t.account,
          Category: t.category,
          Description: t.description,
          AmountPKR: t.amount,
        }))
      );
    }
  };

  const productChartData = products.slice(0, 6).map((p) => ({
    name: p.name.split(' ')[0],
    revenue: p.soldCount * p.sellingPrice,
  }));

  const incomeSum = transactions
    .filter((t) => t.type === 'Income' || t.type === 'Customer Payment')
    .reduce((s, t) => s + t.amount, 0);
  const expenseSum = transactions
    .filter((t) => t.type === 'Expense' || t.type === 'Farmer Payment' || t.type === 'Supplier Payment')
    .reduce((s, t) => s + t.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#17251C]">Reports &amp; Analytics</h1>
          <p className="text-sm text-[#64748B]">
            Filter operational reports by date and export clean CSV spreadsheets
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            aria-label="From date"
            className="h-9 px-3 text-xs font-semibold bg-white border border-[#E5E7EB] rounded-[8px]"
          />
          <span className="text-xs text-[#64748B]">to</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            aria-label="To date"
            className="h-9 px-3 text-xs font-semibold bg-white border border-[#E5E7EB] rounded-[8px]"
          />
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] bg-[#087A35] hover:bg-[#064E2B] text-white text-xs font-semibold"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      {/* Report Tabs */}
      <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-2 flex flex-wrap gap-1.5">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveReport(t.id)}
            className={`px-3.5 py-2 rounded-[8px] text-xs font-semibold transition-colors ${
              activeReport === t.id
                ? 'bg-[#087A35] text-white'
                : 'text-[#64748B] hover:bg-[#F7FAF7] hover:text-[#17251C]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Report Content */}
      <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-6 space-y-6">
        {(activeReport === 'daily-sales' || activeReport === 'monthly-sales') && (
          <>
            <h2 className="text-lg font-bold text-[#17251C]">
              {activeReport === 'daily-sales' ? 'Daily Sales Breakdown' : 'Monthly Sales Summary'}
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm min-w-[600px]">
                <thead className="border-b border-[#E5E7EB] text-xs text-[#64748B]">
                  <tr>
                    <th className="py-2.5">Order #</th>
                    <th className="py-2.5">Customer</th>
                    <th className="py-2.5">Channel</th>
                    <th className="py-2.5">Status</th>
                    <th className="py-2.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td className="py-2.5 font-mono font-bold">{o.orderNumber}</td>
                      <td className="py-2.5">{o.customerName}</td>
                      <td className="py-2.5">{o.source}</td>
                      <td className="py-2.5">{o.status}</td>
                      <td className="py-2.5 text-right font-bold tabular-nums">
                        {formatPKR(o.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeReport === 'product-performance' && (
          <div className="space-y-6">
            <h2 className="text-lg font-bold text-[#17251C]">Top Product Revenue</h2>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={productChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748B' }} tickFormatter={(v) => `${v / 1000}K`} />
                  <Tooltip formatter={(val) => formatPKR(Number(val ?? 0))} />
                  <Bar dataKey="revenue" fill="#087A35" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {activeReport === 'crop-purchase' && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-[#17251C]">Crop Purchase Report</h2>
            <div className="divide-y divide-[#E5E7EB] text-sm">
              {cropPurchases.map((cp) => (
                <div key={cp.id} className="py-3 flex justify-between items-center">
                  <div>
                    <p className="font-bold">
                      {cp.invoiceNumber} · {cp.cropType}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      {cp.farmerName} · {formatNumber(cp.quantityInKg)} Kg ({cp.date})
                    </p>
                  </div>
                  <span className="font-bold text-[#087A35] tabular-nums">
                    {formatPKR(cp.totalAmount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeReport === 'crop-selling' && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-[#17251C]">Crop Selling &amp; Margin Report</h2>
            <div className="divide-y divide-[#E5E7EB] text-sm">
              {cropSales.map((cs) => (
                <div key={cs.id} className="py-3 flex justify-between items-center">
                  <div>
                    <p className="font-bold">
                      {cs.invoiceNumber} · {cs.cropName}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      {cs.buyerName} · {formatNumber(cs.quantityKg)} Kg
                    </p>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="font-bold">{formatPKR(cs.grossAmount)}</p>
                    <p className="text-xs text-[#16A34A] font-semibold">
                      Profit: {formatPKR(cs.netProfit)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeReport === 'inventory' && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-[#17251C]">Product &amp; Grain Inventory Valuation</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              {cropInventory.map((c) => (
                <div key={c.id} className="p-4 rounded-[12px] bg-[#F7FAF7] border border-[#E5E7EB] flex justify-between">
                  <div>
                    <p className="font-bold">{c.cropName}</p>
                    <p className="text-xs text-[#64748B]">{c.warehouse}</p>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="font-bold">{formatNumber(c.quantityKg)} Kg</p>
                    <p className="text-xs text-[#087A35] font-semibold">
                      {formatPKR(c.quantityKg * c.avgPurchaseRatePerKg)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {(activeReport === 'profit-loss' || activeReport === 'expenses') && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-[#17251C]">
              {activeReport === 'profit-loss' ? 'Profit & Loss Statement' : 'Expense Report'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div className="p-4 rounded-[12px] bg-[#EAF7EC] border border-[#BBF7D0]">
                <p className="text-xs text-[#064E2B]">Recorded Inflows</p>
                <p className="text-xl font-extrabold text-[#087A35] tabular-nums mt-1">
                  {formatPKR(incomeSum)}
                </p>
              </div>
              <div className="p-4 rounded-[12px] bg-red-50 border border-red-200">
                <p className="text-xs text-[#DC2626]">Recorded Outflows</p>
                <p className="text-xl font-extrabold text-[#DC2626] tabular-nums mt-1">
                  {formatPKR(expenseSum)}
                </p>
              </div>
              <div className="p-4 rounded-[12px] bg-[#F7FAF7] border border-[#E5E7EB]">
                <p className="text-xs text-[#64748B]">Net Balance</p>
                <p className="text-xl font-extrabold text-[#17251C] tabular-nums mt-1">
                  {formatPKR(incomeSum - expenseSum)}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
