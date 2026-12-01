import React, { useState } from 'react';
import { Warehouse, SlidersHorizontal, History } from 'lucide-react';
import { useAgriMart } from '../../contexts/AgriMartContext';
import { CropInventoryItem } from '../../types';
import { formatNumber, formatPKR } from '../../lib/utils';
import { Modal } from '../../components/ui/Modal';
import { FormInput } from '../../components/forms/FormInput';

export const AdminCropInventoryPage: React.FC = () => {
  const { cropInventory, adjustCropInventory } = useAgriMart();
  const [adjustTarget, setAdjustTarget] = useState<CropInventoryItem | null>(null);
  const [historyTarget, setHistoryTarget] = useState<CropInventoryItem | null>(null);
  const [deltaKg, setDeltaKg] = useState('0');
  const [note, setNote] = useState('');

  const handleAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustTarget) return;
    adjustCropInventory(adjustTarget.id, Number(deltaKg), note || 'Manual stock audit');
    setAdjustTarget(null);
    setDeltaKg('0');
    setNote('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#17251C]">Crop Inventory</h1>
        <p className="text-sm text-[#64748B]">
          Live godown grain stock, average purchase cost, and movement audit logs
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {cropInventory.map((item) => {
          const maunds = (item.quantityKg / 40).toFixed(1);
          const stockValue = item.quantityKg * item.avgPurchaseRatePerKg;
          return (
            <div
              key={item.id}
              className="bg-white border border-[#E5E7EB] rounded-[14px] p-5 flex flex-col justify-between space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-[#17251C]">{item.cropName}</h2>
                  <p className="text-xs text-[#64748B] flex items-center gap-1 mt-0.5">
                    <Warehouse className="w-3.5 h-3.5 text-[#087A35]" />
                    <span>{item.warehouse}</span>
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#64748B] tabular-nums">
                  Updated {item.lastUpdated}
                </span>
              </div>

              <div className="p-4 rounded-[12px] bg-[#EAF7EC] border border-[#BBF7D0] space-y-1">
                <p className="text-xs font-semibold text-[#064E2B]">Available Stock</p>
                <p className="text-2xl font-extrabold text-[#087A35] tabular-nums">
                  {formatNumber(item.quantityKg)} Kg
                </p>
                <p className="text-xs text-[#064E2B] tabular-nums">
                  ≈ {maunds} Maund · Avg {formatPKR(item.avgPurchaseRatePerKg)}/Kg
                </p>
              </div>

              <div className="flex justify-between text-sm pt-1">
                <span className="text-[#64748B]">Inventory Value</span>
                <span className="font-bold text-[#17251C] tabular-nums">
                  {formatPKR(stockValue)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[#E5E7EB]">
                <button
                  type="button"
                  onClick={() => setAdjustTarget(item)}
                  className="py-2 px-3 rounded-[8px] border border-[#E5E7EB] text-xs font-semibold text-[#17251C] hover:bg-[#F7FAF7] flex items-center justify-center gap-1.5"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" /> Adjust
                </button>
                <button
                  type="button"
                  onClick={() => setHistoryTarget(item)}
                  className="py-2 px-3 rounded-[8px] bg-[#087A35] text-white text-xs font-semibold hover:bg-[#064E2B] flex items-center justify-center gap-1.5"
                >
                  <History className="w-3.5 h-3.5" /> History ({item.movements.length})
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Adjust Stock Modal */}
      <Modal
        isOpen={!!adjustTarget}
        onClose={() => setAdjustTarget(null)}
        title={`Adjust ${adjustTarget?.cropName || ''} Stock`}
        size="sm"
      >
        <form onSubmit={handleAdjust} className="space-y-4">
          <FormInput
            label="Adjustment Quantity in Kg (use negative to deduct)"
            type="number"
            required
            value={deltaKg}
            onChange={(e) => setDeltaKg(e.target.value)}
          />
          <FormInput
            label="Reason / Audit Note"
            required
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g., Moisture shrinkage or weighing recount"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-[10px] bg-[#087A35] text-white text-sm font-semibold hover:bg-[#064E2B]"
          >
            Apply Adjustment
          </button>
        </form>
      </Modal>

      {/* Stock Movement History Modal */}
      <Modal
        isOpen={!!historyTarget}
        onClose={() => setHistoryTarget(null)}
        title={`${historyTarget?.cropName || ''} Movement History`}
      >
        {historyTarget && (
          <div className="divide-y divide-[#E5E7EB] text-sm">
            {historyTarget.movements.map((m) => (
              <div key={m.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="font-bold text-[#17251C]">
                    {m.type} · <span className="font-mono text-xs text-[#64748B]">{m.reference}</span>
                  </p>
                  <p className="text-xs text-[#64748B]">{m.note}</p>
                  <p className="text-[11px] text-[#94A3B8]">{m.date}</p>
                </div>
                <span
                  className={`font-extrabold tabular-nums ${
                    m.quantityKg >= 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'
                  }`}
                >
                  {m.quantityKg >= 0 ? '+' : ''}
                  {formatNumber(m.quantityKg)} Kg
                </span>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
};
