import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sprout, Droplets, SprayCan, Plus, Trash2, ArrowRight } from 'lucide-react';
import { useAgriMart } from '../../contexts/AgriMartContext';
import { ProductCategory } from '../../types';
import { formatPKR } from '../../lib/utils';
import { Modal } from '../../components/ui/Modal';
import { FormInput } from '../../components/forms/FormInput';
import { StatusBadge } from '../../components/ui/StatusBadge';

export const AdminCategoriesPage: React.FC = () => {
  const { products } = useAgriMart();

  const categories: {
    name: ProductCategory;
    icon: React.ComponentType<{ className?: string }>;
    desc: string;
  }[] = [
    { name: 'Seeds', icon: Sprout, desc: 'Certified wheat, hybrid maize, basmati rice & cotton seeds.' },
    { name: 'Fertilizers', icon: Droplets, desc: 'Urea 46%, DAP 18-46-0, NPK & Potash SOP soil nutrition.' },
    { name: 'Sprays', icon: SprayCan, desc: 'Herbicides, insecticides & fungicides for crop protection.' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#17251C]">Product Categories</h1>
        <p className="text-sm text-[#64748B]">
          AgriMart core agricultural inventory categories
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const items = products.filter((p) => p.category === cat.name);
          const totalStock = items.reduce((s, p) => s + p.stockQuantity, 0);
          const inventoryVal = items.reduce((s, p) => s + p.stockQuantity * p.sellingPrice, 0);

          return (
            <div
              key={cat.name}
              className="bg-white border border-[#E5E7EB] rounded-[14px] p-6 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-[12px] bg-[#EAF7EC] text-[#087A35] flex items-center justify-center">
                  <Icon className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-bold text-[#17251C]">{cat.name}</h2>
                <p className="text-sm text-[#64748B]">{cat.desc}</p>
              </div>

              <div className="pt-4 border-t border-[#E5E7EB] space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Total SKUs</span>
                  <span className="font-bold tabular-nums">{items.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Total Stock</span>
                  <span className="font-bold tabular-nums">{totalStock} units</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Retail Value</span>
                  <span className="font-bold text-[#087A35] tabular-nums">
                    {formatPKR(inventoryVal)}
                  </span>
                </div>
              </div>

              <Link
                to={`/admin/products?category=${cat.name}`}
                className="w-full py-2.5 px-4 rounded-[10px] bg-[#EAF7EC] hover:bg-[#087A35] text-[#064E2B] hover:text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <span>View {cat.name}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const AdminBrandsPage: React.FC = () => {
  const { brands, products, addBrand, deleteBrand } = useAgriMart();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [country, setCountry] = useState('Pakistan');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addBrand({
      name: name.trim(),
      country,
      categories: ['Seeds', 'Fertilizers'],
      status: 'Active',
    });
    setName('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#17251C]">Brands Management</h1>
          <p className="text-sm text-[#64748B]">Partner seed, fertilizer, and agrochemical brands</p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[10px] bg-[#087A35] hover:bg-[#064E2B] text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" /> Add Brand
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {brands.map((b) => {
          const count = products.filter((p) => p.brand === b.name).length;
          return (
            <div
              key={b.id}
              className="bg-white border border-[#E5E7EB] rounded-[14px] p-5 flex items-center justify-between gap-4"
            >
              <div>
                <h3 className="text-base font-bold text-[#17251C]">{b.name}</h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  {b.country} · <span className="tabular-nums">{count} products</span>
                </p>
                <div className="mt-2.5">
                  <StatusBadge status={b.status} />
                </div>
              </div>
              <button
                type="button"
                onClick={() => deleteBrand(b.id)}
                aria-label={`Delete ${b.name}`}
                className="w-9 h-9 rounded-[8px] border border-[#E5E7EB] flex items-center justify-center text-[#64748B] hover:text-[#DC2626] hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Partner Brand" size="sm">
        <form onSubmit={handleAdd} className="space-y-4">
          <FormInput
            label="Brand Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Tara Crop Sciences"
          />
          <FormInput
            label="Country / Origin"
            required
            value={country}
            onChange={(e) => setCountry(e.target.value)}
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-[10px] bg-[#087A35] text-white text-sm font-semibold hover:bg-[#064E2B]"
          >
            Save Brand
          </button>
        </form>
      </Modal>
    </div>
  );
};
