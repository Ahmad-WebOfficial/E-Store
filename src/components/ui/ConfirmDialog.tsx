import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  variant?: 'danger' | 'primary';
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  variant = 'danger',
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <div className="flex items-start gap-3">
        <div
          className={`w-10 h-10 rounded-[10px] flex items-center justify-center shrink-0 ${
            variant === 'danger' ? 'bg-red-50 text-[#DC2626]' : 'bg-[#EAF7EC] text-[#087A35]'
          }`}
        >
          <AlertTriangle className="w-5 h-5" />
        </div>
        <p className="text-sm text-[#64748B] leading-relaxed pt-1">{message}</p>
      </div>
      <div className="flex items-center justify-end gap-3 mt-6">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-[10px] border border-[#E5E7EB] text-sm font-semibold text-[#17251C] hover:bg-[#F7FAF7] transition-colors"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className={`px-4 py-2 rounded-[10px] text-sm font-semibold text-white transition-colors ${
            variant === 'danger'
              ? 'bg-[#DC2626] hover:bg-red-700'
              : 'bg-[#087A35] hover:bg-[#064E2B]'
          }`}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
};
