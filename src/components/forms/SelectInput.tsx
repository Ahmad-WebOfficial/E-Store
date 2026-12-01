import React from 'react';
import { cn } from '../../lib/utils';

interface SelectOption {
  label: string;
  value: string;
}

interface SelectInputProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: SelectOption[];
  error?: string;
}

export const SelectInput = React.forwardRef<HTMLSelectElement, SelectInputProps>(
  ({ label, options, error, className, id, ...props }, ref) => {
    const selectId = id || label.toLowerCase().replace(/\s+/g, '-');
    return (
      <div className="space-y-1.5">
        <label htmlFor={selectId} className="block text-sm font-semibold text-[#17251C]">
          {label}
          {props.required && <span className="text-[#DC2626] ml-0.5">*</span>}
        </label>
        <select
          id={selectId}
          ref={ref}
          className={cn(
            'w-full px-3.5 py-2.5 text-sm text-[#17251C] bg-white border rounded-[10px] outline-none transition-colors',
            error
              ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-2 focus:ring-red-100'
              : 'border-[#E5E7EB] focus:border-[#087A35] focus:ring-2 focus:ring-[#EAF7EC]',
            className
          )}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {error && <p className="text-xs font-medium text-[#DC2626]">{error}</p>}
      </div>
    );
  }
);

SelectInput.displayName = 'SelectInput';
