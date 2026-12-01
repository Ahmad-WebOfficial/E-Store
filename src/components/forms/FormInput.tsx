import React from 'react';
import { cn } from '../../lib/utils';

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

export const FormInput = React.forwardRef<HTMLInputElement, FormInputProps>(
  ({ label, error, hint, className, id, ...props }, ref) => {
    const inputId = id || label.toLowerCase().replace(/\s+/g, '-');
    return (
      <div className="space-y-1.5">
        <label htmlFor={inputId} className="block text-sm font-semibold text-[#17251C]">
          {label}
          {props.required && <span className="text-[#DC2626] ml-0.5">*</span>}
        </label>
        <input
          id={inputId}
          ref={ref}
          className={cn(
            'w-full px-3.5 py-2.5 text-sm text-[#17251C] bg-white border rounded-[10px] outline-none transition-colors placeholder:text-[#94A3B8]',
            error
              ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-2 focus:ring-red-100'
              : 'border-[#E5E7EB] focus:border-[#087A35] focus:ring-2 focus:ring-[#EAF7EC]',
            className
          )}
          {...props}
        />
        {error && <p className="text-xs font-medium text-[#DC2626]">{error}</p>}
        {!error && hint && <p className="text-xs text-[#64748B]">{hint}</p>}
      </div>
    );
  }
);

FormInput.displayName = 'FormInput';
