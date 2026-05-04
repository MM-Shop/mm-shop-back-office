import type { ReactNode } from 'react';

export interface FormFieldProps {
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  children: ReactNode;
  htmlFor?: string;
}

export function FormField({ label, hint, error, required, children, htmlFor }: FormFieldProps) {
  return (
    <div>
      <label
        className="flex items-center justify-between mb-1.5"
        htmlFor={htmlFor}
      >
        <span className="text-sm font-medium text-ink-800">
          {label}
          {required && <span className="text-accent ml-0.5">*</span>}
        </span>
        {hint && <span className="text-xs text-ink-500">{hint}</span>}
      </label>
      {children}
      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}
