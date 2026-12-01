import React from 'react';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  Loader2,
} from 'lucide-react';
import { cn } from '../../lib/utils';

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  const s = status.toLowerCase();

  let style = 'bg-slate-100 text-slate-700 border-slate-200';
  let Icon = Clock;

  if (
    s.includes('delivered') ||
    s.includes('paid') ||
    s.includes('active') ||
    s.includes('approved') ||
    s.includes('purchased') ||
    s.includes('in stock')
  ) {
    style = 'bg-[#EAF7EC] text-[#064E2B] border-[#BBF7D0]';
    Icon = CheckCircle2;
  } else if (s.includes('processing') || s.includes('partial')) {
    style = 'bg-sky-50 text-sky-800 border-sky-200';
    Icon = Loader2;
  } else if (s.includes('pending') || s.includes('low') || s.includes('draft')) {
    style = 'bg-amber-50 text-amber-800 border-amber-200';
    Icon = AlertTriangle;
  } else if (s.includes('cancel') || s.includes('reject') || s.includes('inactive') || s.includes('out')) {
    style = 'bg-red-50 text-[#DC2626] border-red-200';
    Icon = XCircle;
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] border text-xs font-semibold whitespace-nowrap',
        style,
        className
      )}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{status}</span>
    </span>
  );
};
