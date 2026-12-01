import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingCart,
  ShoppingBag,
  Wheat,
  Package,
  Plus,
  TrendingUp,
  Monitor,
  BarChart3,
  Calendar,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useAgriMart } from '../../contexts/AgriMartContext';
import { SALES_CHART_DATA } from '../../data/mockData';
import { formatPKR, formatNumber } from '../../lib/utils';
import { StatCard } from '../../components/admin/StatCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { AgriImage } from '../../components/ui/AgriImage';

type DateRangeKey = keyof typeof SALES_CHART_DATA;

export const AdminDashboardPage: React.FC = () => {
  const { products, orders, cropPurchases, cropInventory, cropRequests } = useAgriMart();
  const [dateRange, setDateRange] = useState<DateRangeKey>('7 Days');

  const totalSales = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.total, 0);
  const totalOrdersCount = orders.length;
  const totalCropMaund = Math.round(
    cropPurchases.reduce((sum, c) => sum + c.quantityInKg, 0) / 40
  );
  const totalCropStockKg = cropInventory.reduce((sum, c) => sum + c.quantityKg, 0);

  const seedShare = products.filter((p) => p.category === 'Seeds').length;
  const fertShare = products.filter((p) => p.category === 'Fertilizers').length;
  const sprayShare = products.filter((p) => p.category === 'Sprays').length;
  const totalProd = Math.max(1, seedShare + fertShare + sprayShare);

  const pieData = [
    { name: 'Seeds', value: Math.round((seedShare / totalProd) * 100), color: '#087A35' },
    { name: 'Fertilizers', value: Math.round((fertShare / totalProd) * 100), color: '#2563EB' },
    { name: 'Sprays', value: Math.max(1, 100 - Math.round((seedShare / totalProd) * 100) - Math.round((fertShare / totalProd) * 100)), color: '#F59E0B' },
  ];

  const topSelling = [...products].sort((a, b) => b.soldCount - a.soldCount).slice(0, 5);
  const latestOrders = orders.slice(0, 5);
  const lowStockProducts = products.filter((p) => p.stockQuantity <= 20);

  const categoryStockSummary = (['Seeds', 'Fertilizers', 'Sprays'] as const).map((cat) => {
    const items = products.filter((p) => p.category === cat);
    const totalUnits = items.reduce((s, p) => s + p.stockQuantity, 0);
    const pct = Math.min(100, Math.round((totalUnits / 250) * 100));
    return {
      cat,
      totalUnits,
      pct,
      image: items[0]?.images[0] || '',
    };
  });

  const recentActivities = [
    {
      title: `New Order ${orders[0]?.orderNumber || '#ORD-1024'}`,
      subtitle: `${formatPKR(orders[0]?.total || 2850)} · ${orders[0]?.customerName || 'Ahmed Raza'}`,
      color: 'bg-[#087A35]',
    },
    {
      title: 'Crop Purchase Added',
      subtitle: `${cropPurchases[0]?.quantity || 100} ${cropPurchases[0]?.unit || 'Maund'} ${cropPurchases[0]?.cropType || 'Wheat'}`,
      color: 'bg-[#F59E0B]',
    },
    {
      title: `${cropRequests.filter((r) => r.status === 'Pending Review').length} Pending Crop Requests`,
      subtitle: 'Farmer submissions awaiting review',
      color: 'bg-sky-600',
    },
    {
      title: 'Stock Low Alert',
      subtitle: lowStockProducts[0]
        ? `${lowStockProducts[0].name} (Only ${lowStockProducts[0].stockQuantity} left)`
        : 'All product stocks healthy',
      color: 'bg-[#DC2626]',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#17251C]">Welcome Back, Admin!</h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            Here&rsquo;s what&rsquo;s happening with your AgriMart business today.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 bg-white border border-[#E5E7EB] rounded-[10px] text-sm font-semibold text-[#17251C] self-start">
          <Calendar className="w-4 h-4 text-[#087A35]" />
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as DateRangeKey)}
            aria-label="Dashboard date range"
            className="bg-transparent outline-none cursor-pointer"
          >
            <option value="7 Days">Last 7 Days</option>
            <option value="30 Days">Last 30 Days</option>
            <option value="3 Months">Last 3 Months</option>
            <option value="1 Year">This Year</option>
          </select>
        </div>
      </div>

      {/* 4 KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Sales"
          value={formatPKR(totalSales + 230520)}
          trend="+12.5%"
          icon={<ShoppingCart className="w-6 h-6" />}
          accentColor="#16A34A"
          iconBg="bg-[#087A35]"
        />
        <StatCard
          title="Total Orders"
          value={formatNumber(totalOrdersCount + 119)}
          trend="+8.1%"
          icon={<ShoppingBag className="w-6 h-6" />}
          accentColor="#2563EB"
          iconBg="bg-blue-600"
        />
        <StatCard
          title="Crop Purchased"
          value={`${formatNumber(totalCropMaund + 290)} Maund`}
          trend="+15.2%"
          icon={<Wheat className="w-6 h-6" />}
          accentColor="#F59E0B"
          iconBg="bg-amber-500"
        />
        <StatCard
          title="Current Crop Stock"
          value={`${formatNumber(totalCropStockKg)} Kg`}
          trend="+6.3%"
          icon={<Package className="w-6 h-6" />}
          accentColor="#7C3AED"
          iconBg="bg-violet-600"
        />
      </div>

      {/* Middle Row: Sales Overview Chart + Category Donut + Recent Activities */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Sales & Purchase Overview */}
        <div className="xl:col-span-6 bg-white border border-[#E5E7EB] rounded-[14px] p-5 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-base font-bold text-[#17251C]">Sales &amp; Purchase Overview</h2>
            <div className="flex items-center gap-1 p-1 bg-[#F7FAF7] border border-[#E5E7EB] rounded-[10px]">
              {(Object.keys(SALES_CHART_DATA) as DateRangeKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setDateRange(key)}
                  className={`px-2.5 py-1 rounded-[7px] text-xs font-semibold transition-colors ${
                    dateRange === key
                      ? 'bg-[#087A35] text-white'
                      : 'text-[#64748B] hover:text-[#17251C]'
                  }`}
                >
                  {key}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 min-h-[240px]">
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={SALES_CHART_DATA[dateRange]}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  tickFormatter={(v) => `${Math.round(v / 1000)}K`}
                />
                <Tooltip
                  formatter={(value) => formatPKR(Number(value ?? 0))}
                  contentStyle={{ borderRadius: '10px', border: '1px solid #E5E7EB' }}
                />
                <Area
                  type="monotone"
                  dataKey="sales"
                  name="Sales"
                  stroke="#087A35"
                  fill="#087A35"
                  fillOpacity={0.14}
                  strokeWidth={2.5}
                />
                <Area
                  type="monotone"
                  dataKey="purchase"
                  name="Purchases"
                  stroke="#65A30D"
                  fill="#65A30D"
                  fillOpacity={0.08}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Product Categories Donut */}
        <div className="xl:col-span-3 bg-white border border-[#E5E7EB] rounded-[14px] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-base font-bold text-[#17251C]">Product Categories</h2>
            <Link
              to="/admin/categories"
              className="text-xs font-semibold text-[#087A35] hover:underline"
            >
              View Details
            </Link>
          </div>

          <div className="h-[180px] flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  innerRadius={52}
                  outerRadius={76}
                  paddingAngle={3}
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => `${val}%`} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xl font-extrabold text-[#17251C] tabular-nums">
                {products.length}
              </span>
              <span className="text-[11px] text-[#64748B]">SKUs</span>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-[#E5E7EB] text-xs">
            {pieData.map((d) => (
              <div key={d.name} className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-medium text-[#17251C]">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: d.color }}
                  />
                  {d.name}
                </span>
                <span className="font-bold text-[#17251C] tabular-nums">{d.value}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activities */}
        <div className="xl:col-span-3 bg-white border border-[#E5E7EB] rounded-[14px] p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#17251C]">Recent Activities</h2>
            <Link to="/admin/orders" className="text-xs font-semibold text-[#087A35] hover:underline">
              View All
            </Link>
          </div>
          <div className="space-y-4 flex-1">
            {recentActivities.map((act, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <span className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${act.color}`} />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#17251C] truncate">{act.title}</p>
                  <p className="text-xs text-[#64748B] truncate">{act.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
          {lowStockProducts.length > 0 && (
            <div className="mt-4 p-3 rounded-[10px] bg-amber-50 border border-amber-200 flex items-center gap-2 text-xs text-amber-900">
              <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0" />
              <span className="font-semibold">
                {lowStockProducts.length} product(s) running low on stock
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row: Top Selling + Latest Orders + Stock Overview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Top Selling Products */}
        <div className="xl:col-span-4 bg-white border border-[#E5E7EB] rounded-[14px] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#17251C]">Top Selling Products</h2>
            <Link to="/admin/products" className="text-xs font-semibold text-[#087A35] hover:underline">
              View All
            </Link>
          </div>
          <div className="divide-y divide-[#E5E7EB]">
            {topSelling.map((p) => (
              <div key={p.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-2.5 min-w-0">
                  <AgriImage
                    src={p.images[0]}
                    alt={p.name}
                    className="w-9 h-9 rounded-[6px] object-contain bg-[#F7FAF7] shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-semibold text-[#17251C] truncate">{p.name}</p>
                    <p className="text-xs text-[#64748B] tabular-nums">{p.soldCount} Sold</p>
                  </div>
                </div>
                <span className="font-bold text-[#087A35] tabular-nums shrink-0 text-xs">
                  {formatPKR(p.sellingPrice * p.soldCount)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Latest Orders */}
        <div className="xl:col-span-5 bg-white border border-[#E5E7EB] rounded-[14px] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#17251C]">Latest Orders</h2>
            <Link to="/admin/orders" className="text-xs font-semibold text-[#087A35] hover:underline">
              View All
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[420px]">
              <thead>
                <tr className="border-b border-[#E5E7EB] text-[#64748B]">
                  <th className="py-2">Order</th>
                  <th className="py-2">Customer</th>
                  <th className="py-2">Amount</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {latestOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-2.5 font-mono font-bold text-[#087A35]">{o.orderNumber}</td>
                    <td className="py-2.5 font-medium text-[#17251C]">{o.customerName}</td>
                    <td className="py-2.5 font-bold tabular-nums">{formatPKR(o.total)}</td>
                    <td className="py-2.5">
                      <StatusBadge status={o.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Stock Overview */}
        <div className="xl:col-span-3 bg-white border border-[#E5E7EB] rounded-[14px] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#17251C]">Stock Overview</h2>
            <Link to="/admin/products" className="text-xs font-semibold text-[#087A35] hover:underline">
              View All
            </Link>
          </div>
          <div className="space-y-4">
            {categoryStockSummary.map((s) => (
              <div key={s.cat} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#17251C]">{s.cat}</span>
                  <span className="text-[#64748B] tabular-nums">{s.totalUnits} units ({s.pct}%)</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#EAF7EC] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#087A35]"
                    style={{ width: `${s.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {[
          { label: 'New Product', sub: 'Add Product', to: '/admin/products/new', icon: Plus },
          { label: 'Record Purchase', sub: 'Buy Crops', to: '/admin/crop-purchasing/new', icon: Wheat },
          { label: 'Record Sale', sub: 'Sell Crops', to: '/admin/crop-selling', icon: TrendingUp },
          { label: 'Open POS', sub: 'Counter Billing', to: '/admin/pos', icon: Monitor },
          { label: 'View Reports', sub: 'Analytics & CSV', to: '/admin/reports', icon: BarChart3 },
        ].map((qa) => {
          const Icon = qa.icon;
          return (
            <Link
              key={qa.label}
              to={qa.to}
              className="bg-white border border-[#E5E7EB] rounded-[14px] p-4 flex items-center justify-between gap-3 hover:border-[#087A35] hover:shadow-sm transition-all"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-[10px] bg-[#EAF7EC] text-[#087A35] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#17251C] truncate">{qa.label}</p>
                  <p className="text-xs text-[#64748B] truncate">{qa.sub}</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#64748B] shrink-0" />
            </Link>
          );
        })}
      </div>
    </div>
  );
};
