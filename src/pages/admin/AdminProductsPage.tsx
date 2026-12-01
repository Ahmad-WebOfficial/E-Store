import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Search, Edit2, Trash2, Eye } from 'lucide-react';
import { useAgriMart } from '../../contexts/AgriMartContext';
import { Product } from '../../types';
import { formatPKR } from '../../lib/utils';
import { DataTable, Column } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Pagination } from '../../components/ui/Pagination';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Modal } from '../../components/ui/Modal';
import { AgriImage } from '../../components/ui/AgriImage';

export const AdminProductsPage: React.FC = () => {
  const { products, deleteProduct } = useAgriMart();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [categoryFilter, setCategoryFilter] = useState(searchParams.get('category') || 'All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [viewTarget, setViewTarget] = useState<Product | null>(null);

  useEffect(() => {
    setCategoryFilter(searchParams.get('category') || 'All');
    if (searchParams.get('q')) setSearch(searchParams.get('q') || '');
    setPage(1);
  }, [searchParams]);

  const pageSize = 8;

  const filtered = useMemo(() => {
    return products
      .filter((p) => (categoryFilter === 'All' ? true : p.category === categoryFilter))
      .filter((p) => (statusFilter === 'All' ? true : p.status === statusFilter))
      .filter((p) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q)
        );
      });
  }, [products, categoryFilter, statusFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const columns: Column<Product>[] = [
    {
      key: 'product',
      header: 'Product',
      render: (p) => (
        <div className="flex items-center gap-3">
          <AgriImage
            src={p.images[0]}
            alt={p.name}
            className="w-10 h-10 rounded-[8px] object-contain bg-[#F7FAF7] border border-[#E5E7EB] shrink-0"
          />
          <div>
            <p className="font-bold text-[#17251C]">{p.name}</p>
            <p className="text-xs text-[#64748B] font-mono">{p.sku}</p>
          </div>
        </div>
      ),
    },
    { key: 'category', header: 'Category', render: (p) => p.category },
    { key: 'brand', header: 'Brand', render: (p) => p.brand },
    {
      key: 'price',
      header: 'Selling Price',
      align: 'right',
      render: (p) => <span className="font-bold text-[#087A35]">{formatPKR(p.sellingPrice)}</span>,
    },
    {
      key: 'stock',
      header: 'Stock',
      align: 'right',
      render: (p) => (
        <span className={p.stockQuantity <= 20 ? 'font-bold text-[#DC2626]' : 'font-semibold'}>
          {p.stockQuantity} {p.unit}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (p) => <StatusBadge status={p.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (p) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => setViewTarget(p)}
            aria-label={`View ${p.name}`}
            className="w-8 h-8 rounded-[8px] border border-[#E5E7EB] flex items-center justify-center text-[#64748B] hover:text-[#087A35] hover:bg-[#EAF7EC]"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => navigate(`/admin/products/edit/${p.id}`)}
            aria-label={`Edit ${p.name}`}
            className="w-8 h-8 rounded-[8px] border border-[#E5E7EB] flex items-center justify-center text-[#64748B] hover:text-[#087A35] hover:bg-[#EAF7EC]"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(p)}
            aria-label={`Delete ${p.name}`}
            className="w-8 h-8 rounded-[8px] border border-[#E5E7EB] flex items-center justify-center text-[#64748B] hover:text-[#DC2626] hover:bg-red-50"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#17251C]">
            {categoryFilter === 'All' ? 'All Products' : `${categoryFilter} Inventory`}
          </h1>
          <p className="text-sm text-[#64748B]">
            Manage seeds, fertilizers, and agricultural sprays ({filtered.length} SKUs)
          </p>
        </div>
        <Link
          to="/admin/products/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[10px] bg-[#087A35] hover:bg-[#064E2B] text-white text-sm font-semibold transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </Link>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by product name, SKU, or brand..."
            className="w-full h-10 pl-9 pr-3 text-sm border border-[#E5E7EB] rounded-[10px] outline-none focus:border-[#087A35]"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          className="h-10 px-3 text-sm border border-[#E5E7EB] rounded-[10px] bg-white outline-none focus:border-[#087A35]"
        >
          <option value="All">All Categories</option>
          <option value="Seeds">Seeds</option>
          <option value="Fertilizers">Fertilizers</option>
          <option value="Sprays">Sprays</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="h-10 px-3 text-sm border border-[#E5E7EB] rounded-[10px] bg-white outline-none focus:border-[#087A35]"
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Draft">Draft</option>
          <option value="Out of Stock">Out of Stock</option>
        </select>
      </div>

      <DataTable data={paginated} columns={columns} keyExtractor={(p) => p.id} />
      <Pagination
        currentPage={page}
        totalPages={totalPages}
        onPageChange={setPage}
        totalItems={filtered.length}
      />

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteProduct(deleteTarget.id)}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This will remove it from both Admin and Storefront.`}
        confirmLabel="Delete Product"
      />

      <Modal
        isOpen={!!viewTarget}
        onClose={() => setViewTarget(null)}
        title={viewTarget?.name || 'Product Details'}
        subtitle={viewTarget ? `SKU: ${viewTarget.sku} · ${viewTarget.brand}` : undefined}
      >
        {viewTarget && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-4">
              <AgriImage
                src={viewTarget.images[0]}
                alt={viewTarget.name}
                className="w-24 h-24 rounded-[10px] object-contain bg-[#F7FAF7] border border-[#E5E7EB] p-2"
              />
              <div className="space-y-1">
                <StatusBadge status={viewTarget.status} />
                <p className="font-bold text-[#087A35] text-lg tabular-nums">
                  {formatPKR(viewTarget.sellingPrice)}
                </p>
                <p className="text-xs text-[#64748B] tabular-nums">
                  Purchase: {formatPKR(viewTarget.purchasePrice)} · Wholesale: {formatPKR(viewTarget.wholesalePrice)}
                </p>
              </div>
            </div>
            <p className="text-[#17251C] leading-relaxed">{viewTarget.description}</p>
            <div className="grid grid-cols-2 gap-3 p-3 rounded-[10px] bg-[#F7FAF7] border border-[#E5E7EB] text-xs">
              <div>
                <span className="text-[#64748B]">Batch Number:</span>{' '}
                <strong className="font-mono">{viewTarget.batchNumber}</strong>
              </div>
              <div>
                <span className="text-[#64748B]">Expiry Date:</span>{' '}
                <strong>{viewTarget.expiryDate}</strong>
              </div>
              <div>
                <span className="text-[#64748B]">Packaging:</span>{' '}
                <strong>{viewTarget.packagingSize}</strong>
              </div>
              <div>
                <span className="text-[#64748B]">Stock:</span>{' '}
                <strong>{viewTarget.stockQuantity} {viewTarget.unit}</strong>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
