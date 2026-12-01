import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Printer, FileText } from 'lucide-react';
import { useAgriMart } from '../../contexts/AgriMartContext';
import { CropSaleRecord } from '../../types';
import { formatPKR, formatNumber } from '../../lib/utils';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { FormInput } from '../../components/forms/FormInput';
import { SelectInput } from '../../components/forms/SelectInput';

const saleSchema = z.object({
  buyerName: z.string().min(3, 'Buyer name is required'),
  buyerPhone: z.string().min(8, 'Buyer phone is required'),
  buyerCompany: z.string().optional(),
  cropName: z.string().min(2, 'Select a crop'),
  quantityKg: z.number({ message: 'Quantity is required' }).positive('Quantity must be greater than 0'),
  saleRatePerKg: z.number({ message: 'Sale rate is required' }).positive('Sale rate is required'),
  transportExpenses: z.number().min(0),
  otherExpenses: z.number().min(0),
  paymentStatus: z.enum(['Paid', 'Partial', 'Pending']),
  date: z.string().min(4),
  notes: z.string().optional(),
});

type SaleFormValues = z.infer<typeof saleSchema>;

export const AdminCropSellingPage: React.FC = () => {
  const { cropInventory, cropSales, recordCropSale } = useAgriMart();
  const [modalOpen, setModalOpen] = useState(false);
  const [invoiceTarget, setInvoiceTarget] = useState<CropSaleRecord | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<SaleFormValues>({
    resolver: zodResolver(saleSchema),
    defaultValues: {
      cropName: cropInventory[0]?.cropName || 'Wheat',
      transportExpenses: 0,
      otherExpenses: 0,
      paymentStatus: 'Paid',
      date: new Date().toISOString().split('T')[0],
    },
  });

  const selectedCrop = watch('cropName');
  const stockInfo = cropInventory.find((c) => c.cropName === selectedCrop);
  const qtyKg = Number(watch('quantityKg') || 0);
  const rateKg = Number(watch('saleRatePerKg') || 0);
  const transport = Number(watch('transportExpenses') || 0);
  const other = Number(watch('otherExpenses') || 0);

  const gross = qtyKg * rateKg;
  const estCost = qtyKg * (stockInfo?.avgPurchaseRatePerKg || 0);
  const estProfit = gross - estCost - transport - other;

  const onSubmit = (data: SaleFormValues) => {
    const created = recordCropSale(data);
    if (created) {
      setModalOpen(false);
      reset();
      setInvoiceTarget(created);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#17251C]">Crop Selling</h1>
          <p className="text-sm text-[#64748B]">
            Sell stocked grains to flour mills &amp; wholesalers with automatic profit calculation
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[10px] bg-[#087A35] hover:bg-[#064E2B] text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          <span>Create Crop Sale</span>
        </button>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-[14px] overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[740px]">
          <thead className="bg-[#F7FAF7] border-b border-[#E5E7EB] text-xs text-[#64748B]">
            <tr>
              <th className="py-3 px-4">Invoice</th>
              <th className="py-3 px-4">Buyer</th>
              <th className="py-3 px-4">Crop</th>
              <th className="py-3 px-4 text-right">Quantity</th>
              <th className="py-3 px-4 text-right">Gross Sale</th>
              <th className="py-3 px-4 text-right">Net Profit</th>
              <th className="py-3 px-4">Payment</th>
              <th className="py-3 px-4 text-right">Invoice</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {cropSales.map((cs) => (
              <tr key={cs.id} className="hover:bg-[#F7FAF7]">
                <td className="py-3 px-4 font-mono font-bold text-[#087A35]">
                  {cs.invoiceNumber}
                  <p className="text-[11px] font-sans font-normal text-[#64748B]">{cs.date}</p>
                </td>
                <td className="py-3 px-4">
                  <p className="font-semibold text-[#17251C]">{cs.buyerName}</p>
                  <p className="text-xs text-[#64748B]">{cs.buyerPhone}</p>
                </td>
                <td className="py-3 px-4 font-semibold">{cs.cropName}</td>
                <td className="py-3 px-4 text-right tabular-nums">
                  {formatNumber(cs.quantityKg)} Kg
                </td>
                <td className="py-3 px-4 text-right font-bold tabular-nums">
                  {formatPKR(cs.grossAmount)}
                </td>
                <td
                  className={`py-3 px-4 text-right font-extrabold tabular-nums ${
                    cs.netProfit >= 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'
                  }`}
                >
                  {formatPKR(cs.netProfit)}
                </td>
                <td className="py-3 px-4">
                  <StatusBadge status={cs.paymentStatus} />
                </td>
                <td className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => setInvoiceTarget(cs)}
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

      {/* Create Crop Sale Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Crop Sale"
        subtitle="Deducts sold quantity from Crop Inventory automatically"
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormInput
              label="Buyer / Mill Name"
              required
              error={errors.buyerName?.message}
              {...register('buyerName')}
            />
            <FormInput
              label="Buyer Phone"
              required
              error={errors.buyerPhone?.message}
              {...register('buyerPhone')}
            />
            <FormInput label="Company (Optional)" {...register('buyerCompany')} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <SelectInput
              label="Select Crop"
              required
              options={cropInventory.map((c) => ({
                label: `${c.cropName} (${formatNumber(c.quantityKg)} Kg avail.)`,
                value: c.cropName,
              }))}
              {...register('cropName')}
            />
            <FormInput
              label="Quantity (Kg)"
              type="number"
              required
              hint={`Available: ${formatNumber(stockInfo?.quantityKg || 0)} Kg`}
              error={errors.quantityKg?.message}
              {...register('quantityKg', { valueAsNumber: true })}
            />
            <FormInput
              label="Sale Rate / Kg (PKR)"
              type="number"
              required
              error={errors.saleRatePerKg?.message}
              {...register('saleRatePerKg', { valueAsNumber: true })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <FormInput
              label="Transport Expenses"
              type="number"
              {...register('transportExpenses', { valueAsNumber: true })}
            />
            <FormInput
              label="Other Expenses"
              type="number"
              {...register('otherExpenses', { valueAsNumber: true })}
            />
            <SelectInput
              label="Payment Status"
              options={[
                { label: 'Paid', value: 'Paid' },
                { label: 'Partial', value: 'Partial' },
                { label: 'Pending', value: 'Pending' },
              ]}
              {...register('paymentStatus')}
            />
            <FormInput label="Sale Date" type="date" required {...register('date')} />
          </div>

          <div className="p-4 rounded-[12px] bg-[#EAF7EC] border border-[#BBF7D0] grid grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-xs text-[#064E2B]">Gross Sale Amount</p>
              <p className="font-bold tabular-nums">{formatPKR(gross)}</p>
            </div>
            <div>
              <p className="text-xs text-[#064E2B]">Stock Cost Basis</p>
              <p className="font-bold tabular-nums">{formatPKR(estCost)}</p>
            </div>
            <div>
              <p className="text-xs text-[#064E2B]">Estimated Net Profit</p>
              <p
                className={`font-extrabold tabular-nums ${
                  estProfit >= 0 ? 'text-[#087A35]' : 'text-[#DC2626]'
                }`}
              >
                {formatPKR(estProfit)}
              </p>
            </div>
          </div>

          <FormInput label="Notes (Optional)" {...register('notes')} />

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-[10px] border border-[#E5E7EB] text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-[10px] bg-[#087A35] text-white text-sm font-semibold hover:bg-[#064E2B]"
            >
              Complete Sale
            </button>
          </div>
        </form>
      </Modal>

      {/* Sales Invoice Modal */}
      <Modal
        isOpen={!!invoiceTarget}
        onClose={() => setInvoiceTarget(null)}
        title={`Crop Sales Invoice ${invoiceTarget?.invoiceNumber || ''}`}
      >
        {invoiceTarget && (
          <div className="space-y-4 text-sm">
            <div className="p-4 rounded-[10px] bg-[#F7FAF7] border border-[#E5E7EB]">
              <p className="font-bold text-[#064E2B]">AgriMart Wholesale Grain Sales</p>
              <p className="text-xs text-[#64748B]">Date: {invoiceTarget.date}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-[#64748B]">Buyer</p>
                <p className="font-bold">{invoiceTarget.buyerName}</p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Crop Sold</p>
                <p className="font-bold">
                  {invoiceTarget.cropName} · {formatNumber(invoiceTarget.quantityKg)} Kg
                </p>
              </div>
            </div>
            <div className="border-t border-[#E5E7EB] pt-3 space-y-1.5 tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Gross Amount</span>
                <span className="font-bold">{formatPKR(invoiceTarget.grossAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Expenses</span>
                <span>
                  {formatPKR(invoiceTarget.transportExpenses + invoiceTarget.otherExpenses)}
                </span>
              </div>
              <div className="flex justify-between font-extrabold text-base pt-2 border-t border-[#E5E7EB]">
                <span>Net Profit</span>
                <span className="text-[#087A35]">{formatPKR(invoiceTarget.netProfit)}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="w-full py-2.5 rounded-[10px] bg-[#087A35] text-white font-semibold flex items-center justify-center gap-2 no-print"
            >
              <Printer className="w-4 h-4" /> Print Sales Invoice
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
};
