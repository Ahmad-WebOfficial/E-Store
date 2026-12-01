import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Plus,
  Check,
  X,
  Printer,
  FileText,
  Banknote,
  ArrowRight,
} from 'lucide-react';
import { useAgriMart } from '../../contexts/AgriMartContext';
import { CropPurchaseRecord } from '../../types';
import { formatPKR, formatNumber, convertToKg } from '../../lib/utils';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { FormInput } from '../../components/forms/FormInput';
import { SelectInput } from '../../components/forms/SelectInput';

const purchaseSchema = z.object({
  farmerName: z.string().min(3, 'Farmer name is required'),
  phone: z.string().min(10, 'Phone number is required'),
  cropType: z.string().min(2, 'Crop type is required'),
  quantity: z.number({ message: 'Quantity is required' }).positive('Quantity must be greater than 0'),
  unit: z.enum(['Maund', 'Kg', 'Ton']),
  ratePerUnit: z.number({ message: 'Rate is required' }).positive('Rate per unit is required'),
  quality: z.enum(['Grade A', 'Grade B', 'Standard']),
  moisturePercentage: z.number().min(0).max(50),
  transportCost: z.number().min(0),
  otherExpenses: z.number().min(0),
  paymentStatus: z.enum(['Paid', 'Partial', 'Pending']),
  paidAmount: z.number().min(0),
  warehouse: z.string().min(2, 'Warehouse is required'),
  date: z.string().min(4),
  notes: z.string().optional(),
});

type PurchaseFormValues = z.infer<typeof purchaseSchema>;

export const AdminCropPurchasingPage: React.FC<{ defaultNewOpen?: boolean }> = ({
  defaultNewOpen = false,
}) => {
  const {
    cropRequests,
    cropPurchases,
    farmers,
    updateCropRequestStatus,
    recordCropPurchase,
    recordFarmerPayment,
  } = useAgriMart();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab =
    searchParams.get('tab') === 'payments'
      ? 'payments'
      : searchParams.get('tab') === 'requests'
      ? 'requests'
      : 'purchases';

  const [activeTab, setActiveTab] = useState<'purchases' | 'requests' | 'payments'>(
    defaultNewOpen ? 'purchases' : initialTab
  );
  const [newModalOpen, setNewModalOpen] = useState(defaultNewOpen);
  const [invoiceTarget, setInvoiceTarget] = useState<CropPurchaseRecord | null>(null);

  useEffect(() => {
    if (defaultNewOpen) setNewModalOpen(true);
  }, [defaultNewOpen]);

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t === 'payments') setActiveTab('payments');
    else if (t === 'requests') setActiveTab('requests');
  }, [searchParams]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<PurchaseFormValues>({
    resolver: zodResolver(purchaseSchema),
    defaultValues: {
      cropType: 'Wheat',
      unit: 'Maund',
      quality: 'Grade A',
      moisturePercentage: 11.5,
      transportCost: 0,
      otherExpenses: 0,
      paymentStatus: 'Paid',
      paidAmount: 0,
      warehouse: 'Renala Khurd Main Godown',
      date: new Date().toISOString().split('T')[0],
    },
  });

  const qty = Number(watch('quantity') || 0);
  const rate = Number(watch('ratePerUnit') || 0);
  const unit = watch('unit');
  const transport = Number(watch('transportCost') || 0);
  const other = Number(watch('otherExpenses') || 0);
  const cropCost = qty * rate;
  const totalCost = cropCost + transport + other;
  const kgPreview = convertToKg(qty, unit);

  const onSubmit = (data: PurchaseFormValues) => {
    const paid = data.paymentStatus === 'Paid' ? data.quantity * data.ratePerUnit : data.paidAmount;
    const record = recordCropPurchase({
      ...data,
      paidAmount: paid,
    });
    setNewModalOpen(false);
    reset();
    setInvoiceTarget(record);
  };

  const handleConvertRequest = (reqId: string) => {
    const req = cropRequests.find((r) => r.id === reqId);
    if (!req) return;
    setValue('farmerName', req.farmerName);
    setValue('phone', req.phone);
    setValue('cropType', req.cropType);
    setValue('quantity', req.quantity);
    setValue('unit', req.unit);
    setValue('ratePerUnit', req.expectedPricePerUnit);
    setValue('quality', req.quality);
    setValue('moisturePercentage', req.moisturePercentage || 12);
    setValue('paidAmount', req.quantity * req.expectedPricePerUnit);
    updateCropRequestStatus(req.id, 'Purchased');
    setNewModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#17251C]">Crop Purchasing</h1>
          <p className="text-sm text-[#64748B]">
            Review farmer sale requests, record direct purchases, and settle farmer balances
          </p>
        </div>
        <button
          type="button"
          onClick={() => setNewModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[10px] bg-[#087A35] hover:bg-[#064E2B] text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          <span>New Crop Purchase</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-white border border-[#E5E7EB] rounded-[12px] w-fit">
        {[
          { id: 'purchases', label: `Purchase Ledger (${cropPurchases.length})` },
          { id: 'requests', label: `Farmer Requests (${cropRequests.length})` },
          { id: 'payments', label: 'Farmer Payments' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setActiveTab(t.id as typeof activeTab);
              setSearchParams(t.id === 'purchases' ? {} : { tab: t.id });
            }}
            className={`px-4 py-2 rounded-[8px] text-sm font-semibold transition-colors ${
              activeTab === t.id
                ? 'bg-[#087A35] text-white'
                : 'text-[#64748B] hover:text-[#17251C]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Purchase Ledger */}
      {activeTab === 'purchases' && (
        <div className="bg-white border border-[#E5E7EB] rounded-[14px] overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[780px]">
            <thead className="bg-[#F7FAF7] border-b border-[#E5E7EB] text-xs text-[#64748B]">
              <tr>
                <th className="py-3 px-4">Invoice</th>
                <th className="py-3 px-4">Farmer</th>
                <th className="py-3 px-4">Crop</th>
                <th className="py-3 px-4 text-right">Quantity</th>
                <th className="py-3 px-4 text-right">Rate</th>
                <th className="py-3 px-4 text-right">Total Cost</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4 text-right">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {cropPurchases.map((cp) => (
                <tr key={cp.id} className="hover:bg-[#F7FAF7]">
                  <td className="py-3 px-4 font-mono font-bold text-[#087A35]">
                    {cp.invoiceNumber}
                    <p className="text-[11px] font-sans font-normal text-[#64748B]">{cp.date}</p>
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-[#17251C]">{cp.farmerName}</p>
                    <p className="text-xs text-[#64748B]">{cp.phone}</p>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-semibold">{cp.cropType}</span>
                    <p className="text-xs text-[#64748B]">{cp.quality} · {cp.moisturePercentage}%</p>
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums">
                    {cp.quantity} {cp.unit}
                    <p className="text-xs text-[#64748B]">({formatNumber(cp.quantityInKg)} Kg)</p>
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums">{formatPKR(cp.ratePerUnit)}</td>
                  <td className="py-3 px-4 text-right font-bold tabular-nums">
                    {formatPKR(cp.totalAmount)}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={cp.paymentStatus} />
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => setInvoiceTarget(cp)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] border border-[#E5E7EB] text-xs font-semibold hover:bg-[#EAF7EC]"
                    >
                      <FileText className="w-3.5 h-3.5" /> Invoice
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 2: Farmer Requests */}
      {activeTab === 'requests' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {cropRequests.map((req) => (
            <div
              key={req.id}
              className="bg-white border border-[#E5E7EB] rounded-[14px] p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs font-bold text-[#087A35]">{req.id}</p>
                  <h3 className="text-base font-bold text-[#17251C]">{req.farmerName}</h3>
                  <p className="text-xs text-[#64748B]">
                    {req.phone} · {req.village}, {req.district}
                  </p>
                </div>
                <StatusBadge status={req.status} />
              </div>

              <div className="grid grid-cols-3 gap-2 p-3 rounded-[10px] bg-[#F7FAF7] border border-[#E5E7EB] text-xs">
                <div>
                  <p className="text-[#64748B]">Crop</p>
                  <p className="font-bold text-[#17251C]">{req.cropType}</p>
                </div>
                <div>
                  <p className="text-[#64748B]">Lot Size</p>
                  <p className="font-bold text-[#17251C] tabular-nums">
                    {req.quantity} {req.unit}
                  </p>
                </div>
                <div>
                  <p className="text-[#64748B]">Expected Rate</p>
                  <p className="font-bold text-[#087A35] tabular-nums">
                    {formatPKR(req.expectedPricePerUnit)}
                  </p>
                </div>
              </div>

              {req.notes && <p className="text-xs text-[#64748B] italic">&ldquo;{req.notes}&rdquo;</p>}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {req.status === 'Pending Review' && (
                  <>
                    <button
                      type="button"
                      onClick={() => updateCropRequestStatus(req.id, 'Approved')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] bg-[#EAF7EC] text-[#087A35] text-xs font-semibold hover:bg-[#087A35] hover:text-white"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => updateCropRequestStatus(req.id, 'Rejected')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] bg-red-50 text-[#DC2626] text-xs font-semibold hover:bg-[#DC2626] hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" /> Reject
                    </button>
                  </>
                )}
                {req.status !== 'Purchased' && req.status !== 'Rejected' && (
                  <button
                    type="button"
                    onClick={() => handleConvertRequest(req.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] bg-[#087A35] text-white text-xs font-semibold hover:bg-[#064E2B]"
                  >
                    <span>Convert to Purchase</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Farmer Payments */}
      {activeTab === 'payments' && (
        <div className="bg-white border border-[#E5E7EB] rounded-[14px] overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[640px]">
            <thead className="bg-[#F7FAF7] border-b border-[#E5E7EB] text-xs text-[#64748B]">
              <tr>
                <th className="py-3 px-4">Farmer</th>
                <th className="py-3 px-4">District</th>
                <th className="py-3 px-4 text-right">Total Supplied</th>
                <th className="py-3 px-4 text-right">Total Earned</th>
                <th className="py-3 px-4 text-right">Pending Balance</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {farmers.map((f) => (
                <tr key={f.id}>
                  <td className="py-3 px-4">
                    <p className="font-bold text-[#17251C]">{f.name}</p>
                    <p className="text-xs text-[#64748B]">{f.phone}</p>
                  </td>
                  <td className="py-3 px-4">{f.district}</td>
                  <td className="py-3 px-4 text-right tabular-nums">{f.totalSuppliedMaund} Maund</td>
                  <td className="py-3 px-4 text-right font-semibold tabular-nums">
                    {formatPKR(f.totalEarned)}
                  </td>
                  <td className="py-3 px-4 text-right font-bold tabular-nums text-[#DC2626]">
                    {formatPKR(f.pendingPayment)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    {f.pendingPayment > 0 ? (
                      <button
                        type="button"
                        onClick={() => recordFarmerPayment(f.id, f.pendingPayment, 'Bank Account')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[#087A35] text-white text-xs font-semibold hover:bg-[#064E2B]"
                      >
                        <Banknote className="w-3.5 h-3.5" /> Settle Full
                      </button>
                    ) : (
                      <StatusBadge status="Paid" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-4 border-t border-[#E5E7EB] text-xs text-[#64748B]">
            View full farmer account ledgers in <Link to="/admin/farmers" className="font-semibold text-[#087A35] hover:underline">Farmers Management</Link>.
          </div>
        </div>
      )}

      {/* New Crop Purchase Modal */}
      <Modal
        isOpen={newModalOpen}
        onClose={() => setNewModalOpen(false)}
        title="Record Crop Purchase"
        subtitle="Automatically calculates total cost and updates Crop Inventory & Farmer Ledger"
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              label="Farmer Name"
              required
              error={errors.farmerName?.message}
              {...register('farmerName')}
            />
            <FormInput
              label="Phone Number"
              required
              error={errors.phone?.message}
              {...register('phone')}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <SelectInput
              label="Crop Type"
              required
              options={[
                { label: 'Wheat', value: 'Wheat' },
                { label: 'Basmati Rice', value: 'Basmati Rice' },
                { label: 'Maize', value: 'Maize' },
                { label: 'Cotton', value: 'Cotton' },
              ]}
              {...register('cropType')}
            />
            <FormInput
              label="Quantity"
              type="number"
              step="any"
              required
              error={errors.quantity?.message}
              {...register('quantity', { valueAsNumber: true })}
            />
            <SelectInput
              label="Unit"
              required
              options={[
                { label: 'Maund (40 Kg)', value: 'Maund' },
                { label: 'Kg', value: 'Kg' },
                { label: 'Ton (1000 Kg)', value: 'Ton' },
              ]}
              {...register('unit')}
            />
            <FormInput
              label="Rate / Unit (PKR)"
              type="number"
              required
              error={errors.ratePerUnit?.message}
              {...register('ratePerUnit', { valueAsNumber: true })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <SelectInput
              label="Quality"
              options={[
                { label: 'Grade A', value: 'Grade A' },
                { label: 'Grade B', value: 'Grade B' },
                { label: 'Standard', value: 'Standard' },
              ]}
              {...register('quality')}
            />
            <FormInput
              label="Moisture %"
              type="number"
              step="0.1"
              {...register('moisturePercentage', { valueAsNumber: true })}
            />
            <FormInput
              label="Transport Cost (PKR)"
              type="number"
              {...register('transportCost', { valueAsNumber: true })}
            />
            <FormInput
              label="Other Expenses (PKR)"
              type="number"
              {...register('otherExpenses', { valueAsNumber: true })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <SelectInput
              label="Payment Status"
              options={[
                { label: 'Paid', value: 'Paid' },
                { label: 'Partial', value: 'Partial' },
                { label: 'Pending', value: 'Pending' },
              ]}
              {...register('paymentStatus')}
            />
            <FormInput
              label="Paid Amount (PKR)"
              type="number"
              {...register('paidAmount', { valueAsNumber: true })}
            />
            <FormInput label="Warehouse" required {...register('warehouse')} />
            <FormInput label="Date" type="date" required {...register('date')} />
          </div>

          <div className="p-4 rounded-[12px] bg-[#EAF7EC] border border-[#BBF7D0] grid grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-xs text-[#064E2B]">Inventory Intake</p>
              <p className="font-bold text-[#17251C] tabular-nums">{formatNumber(kgPreview)} Kg</p>
            </div>
            <div>
              <p className="text-xs text-[#064E2B]">Crop Value</p>
              <p className="font-bold text-[#17251C] tabular-nums">{formatPKR(cropCost)}</p>
            </div>
            <div>
              <p className="text-xs text-[#064E2B]">Total Cost (incl. Transport)</p>
              <p className="font-extrabold text-[#087A35] tabular-nums">{formatPKR(totalCost)}</p>
            </div>
          </div>

          <FormInput label="Notes (Optional)" {...register('notes')} />

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setNewModalOpen(false)}
              className="px-4 py-2 rounded-[10px] border border-[#E5E7EB] text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-[10px] bg-[#087A35] text-white text-sm font-semibold hover:bg-[#064E2B]"
            >
              Record Purchase &amp; Update Stock
            </button>
          </div>
        </form>
      </Modal>

      {/* Purchase Invoice Modal */}
      <Modal
        isOpen={!!invoiceTarget}
        onClose={() => setInvoiceTarget(null)}
        title={`Purchase Invoice ${invoiceTarget?.invoiceNumber || ''}`}
      >
        {invoiceTarget && (
          <div className="space-y-4 text-sm">
            <div className="p-4 rounded-[10px] bg-[#F7FAF7] border border-[#E5E7EB] space-y-1">
              <p className="font-bold text-base text-[#064E2B]">AgriMart Crop Procurement Slip</p>
              <p className="text-xs text-[#64748B]">Date: {invoiceTarget.date} · Warehouse: {invoiceTarget.warehouse}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-[#64748B]">Farmer Name</p>
                <p className="font-bold">{invoiceTarget.farmerName}</p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Phone</p>
                <p className="font-bold">{invoiceTarget.phone}</p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Crop &amp; Quality</p>
                <p className="font-bold">{invoiceTarget.cropType} ({invoiceTarget.quality})</p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Weighbridge Quantity</p>
                <p className="font-bold tabular-nums">
                  {invoiceTarget.quantity} {invoiceTarget.unit} ({formatNumber(invoiceTarget.quantityInKg)} Kg)
                </p>
              </div>
            </div>
            <div className="border-t border-[#E5E7EB] pt-3 space-y-1.5 tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Crop Cost</span>
                <span className="font-semibold">{formatPKR(invoiceTarget.cropCost)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Transport + Other Expenses</span>
                <span className="font-semibold">
                  {formatPKR(invoiceTarget.transportCost + invoiceTarget.otherExpenses)}
                </span>
              </div>
              <div className="flex justify-between font-extrabold text-base pt-2 border-t border-[#E5E7EB]">
                <span>Total Purchase Cost</span>
                <span className="text-[#087A35]">{formatPKR(invoiceTarget.totalAmount)}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="w-full py-2.5 rounded-[10px] bg-[#087A35] text-white font-semibold flex items-center justify-center gap-2 no-print"
            >
              <Printer className="w-4 h-4" /> Print Purchase Invoice
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
};
