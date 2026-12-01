import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Upload } from 'lucide-react';
import { useAgriMart } from '../../contexts/AgriMartContext';
import { IMAGES } from '../../data/mockData';
import { FormInput } from '../../components/forms/FormInput';
import { SelectInput } from '../../components/forms/SelectInput';

const productSchema = z.object({
  name: z.string().min(3, 'Product name is required'),
  sku: z.string().min(3, 'SKU is required'),
  category: z.enum(['Seeds', 'Fertilizers', 'Sprays']),
  brand: z.string().min(2, 'Brand is required'),
  description: z.string().min(10, 'Description is required'),
  purchasePrice: z.number({ message: 'Purchase price is required' }).positive('Purchase price must be positive'),
  sellingPrice: z.number({ message: 'Selling price is required' }).positive('Selling price must be positive'),
  wholesalePrice: z.number({ message: 'Wholesale price is required' }).positive('Wholesale price must be positive'),
  stockQuantity: z.number({ message: 'Stock quantity is required' }).min(0, 'Stock cannot be negative'),
  unit: z.string().min(1, 'Unit is required'),
  packagingSize: z.string().min(1, 'Packaging size is required'),
  batchNumber: z.string().min(2, 'Batch number is required'),
  expiryDate: z.string().min(4, 'Expiry date is required'),
  usageInstructions: z.string().min(5, 'Usage instructions are required'),
  status: z.enum(['Active', 'Draft', 'Out of Stock']),
});

type ProductFormValues = z.infer<typeof productSchema>;

export const AdminProductFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { products, brands, addProduct, updateProduct } = useAgriMart();

  const existing = id ? products.find((p) => p.id === id) : undefined;
  const [previewImage, setPreviewImage] = useState<string>(
    existing?.images[0] || IMAGES.wheatSeeds
  );

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: existing
      ? {
          name: existing.name,
          sku: existing.sku,
          category: existing.category,
          brand: existing.brand,
          description: existing.description,
          purchasePrice: existing.purchasePrice,
          sellingPrice: existing.sellingPrice,
          wholesalePrice: existing.wholesalePrice,
          stockQuantity: existing.stockQuantity,
          unit: existing.unit,
          packagingSize: existing.packagingSize,
          batchNumber: existing.batchNumber,
          expiryDate: existing.expiryDate,
          usageInstructions: existing.usageInstructions,
          status: existing.status,
        }
      : {
          category: 'Seeds',
          brand: brands[0]?.name || 'Harvest Gold',
          unit: 'Bag',
          packagingSize: '20 Kg Bag',
          status: 'Active',
          expiryDate: '2028-12-31',
        },
  });

  const selectedCat = watch('category');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPreviewImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const onSubmit = (data: ProductFormValues) => {
    const fallbackImg =
      data.category === 'Seeds'
        ? IMAGES.wheatSeeds
        : data.category === 'Fertilizers'
        ? IMAGES.dapFertilizer
        : IMAGES.sprayBottle;

    const finalImage = previewImage || fallbackImg;

    if (existing) {
      updateProduct(existing.id, {
        ...data,
        images: [finalImage, ...existing.images.slice(1)],
      });
    } else {
      addProduct({
        ...data,
        images: [finalImage],
        specifications: {
          'Packaging': data.packagingSize,
          'Batch': data.batchNumber,
          'Expiry': data.expiryDate,
        },
      });
    }
    navigate('/admin/products');
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link
            to="/admin/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#087A35] hover:underline mb-1"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Products
          </Link>
          <h1 className="text-2xl font-extrabold text-[#17251C]">
            {existing ? `Edit Product: ${existing.name}` : 'Add New Product'}
          </h1>
        </div>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white border border-[#E5E7EB] rounded-[14px] p-6 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput
            label="Product Name"
            placeholder="e.g., Wheat Seeds (Akbar-19)"
            required
            error={errors.name?.message}
            {...register('name')}
          />
          <FormInput
            label="SKU"
            placeholder="e.g., SEED-WHT-099"
            required
            error={errors.sku?.message}
            {...register('sku')}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <SelectInput
            label="Category"
            required
            options={[
              { label: 'Seeds', value: 'Seeds' },
              { label: 'Fertilizers', value: 'Fertilizers' },
              { label: 'Sprays', value: 'Sprays' },
            ]}
            error={errors.category?.message}
            {...register('category')}
          />
          <SelectInput
            label="Brand"
            required
            options={brands.map((b) => ({ label: b.name, value: b.name }))}
            error={errors.brand?.message}
            {...register('brand')}
          />
          <SelectInput
            label="Product Status"
            required
            options={[
              { label: 'Active', value: 'Active' },
              { label: 'Draft', value: 'Draft' },
              { label: 'Out of Stock', value: 'Out of Stock' },
            ]}
            error={errors.status?.message}
            {...register('status')}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormInput
            label="Purchase Price (PKR)"
            type="number"
            required
            error={errors.purchasePrice?.message}
            {...register('purchasePrice', { valueAsNumber: true })}
          />
          <FormInput
            label="Selling Price (PKR)"
            type="number"
            required
            error={errors.sellingPrice?.message}
            {...register('sellingPrice', { valueAsNumber: true })}
          />
          <FormInput
            label="Wholesale Price (PKR)"
            type="number"
            required
            error={errors.wholesalePrice?.message}
            {...register('wholesalePrice', { valueAsNumber: true })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormInput
            label="Stock Quantity"
            type="number"
            required
            error={errors.stockQuantity?.message}
            {...register('stockQuantity', { valueAsNumber: true })}
          />
          <FormInput
            label="Unit"
            placeholder="Bag / Bottle"
            required
            error={errors.unit?.message}
            {...register('unit')}
          />
          <FormInput
            label="Packaging Size"
            placeholder="e.g., 50 Kg Bag / 1 Litre"
            required
            error={errors.packagingSize?.message}
            {...register('packagingSize')}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput
            label="Batch Number"
            placeholder="e.g., HG-2026-11"
            required
            error={errors.batchNumber?.message}
            {...register('batchNumber')}
          />
          <FormInput
            label="Expiry Date"
            type="date"
            required
            error={errors.expiryDate?.message}
            {...register('expiryDate')}
          />
        </div>

        {/* Product Image Selection / Upload */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-[#17251C]">Product Image</label>
          <div className="flex flex-wrap items-center gap-4">
            <img
              src={previewImage}
              alt="Preview"
              className="w-20 h-20 rounded-[10px] object-contain bg-[#F7FAF7] border border-[#E5E7EB] p-1.5"
            />
            <div className="flex flex-wrap gap-2">
              {[
                { label: 'Seed Bag', img: IMAGES.wheatSeeds },
                { label: 'Urea Bag', img: IMAGES.ureaFertilizer },
                { label: 'DAP Bag', img: IMAGES.dapFertilizer },
                { label: 'Spray Bottle', img: IMAGES.sprayBottle },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setPreviewImage(preset.img)}
                  className={`px-3 py-1.5 rounded-[8px] border text-xs font-semibold ${
                    previewImage === preset.img
                      ? 'border-[#087A35] bg-[#EAF7EC] text-[#064E2B]'
                      : 'border-[#E5E7EB] text-[#64748B]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
              <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] border border-[#E5E7EB] text-xs font-semibold text-[#17251C] hover:bg-[#F7FAF7]">
                <Upload className="w-3.5 h-3.5" /> Upload Custom
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
          </div>
          <p className="text-xs text-[#64748B]">
            Selected Category: <strong>{selectedCat}</strong>
          </p>
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-[#17251C]">Description *</label>
          <textarea
            rows={3}
            className="w-full px-3.5 py-2.5 text-sm border border-[#E5E7EB] rounded-[10px] outline-none focus:border-[#087A35]"
            {...register('description')}
          />
          {errors.description && (
            <p className="text-xs font-medium text-[#DC2626]">{errors.description.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-[#17251C]">
            Usage Instructions *
          </label>
          <textarea
            rows={2}
            className="w-full px-3.5 py-2.5 text-sm border border-[#E5E7EB] rounded-[10px] outline-none focus:border-[#087A35]"
            {...register('usageInstructions')}
          />
          {errors.usageInstructions && (
            <p className="text-xs font-medium text-[#DC2626]">
              {errors.usageInstructions.message}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            to="/admin/products"
            className="px-5 py-2.5 rounded-[10px] border border-[#E5E7EB] text-sm font-semibold text-[#17251C] hover:bg-[#F7FAF7]"
          >
            Cancel
          </Link>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-[10px] bg-[#087A35] hover:bg-[#064E2B] text-white text-sm font-semibold"
          >
            {existing ? 'Update Product' : 'Save Product'}
          </button>
        </div>
      </form>
    </div>
  );
};
