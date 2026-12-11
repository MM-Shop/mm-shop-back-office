import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/utils/classNames';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, error, ...rest },
  ref,
) {
  return (
    <input
      ref={ref}
      className={cn(
        'w-full h-10 px-3 rounded-lg border bg-cream-50/60 text-ink-650 text-sm placeholder:text-ink-400 transition',
        error
          ? 'border-red-300 focus:border-red-500'
          : 'border-ink-900/12 focus:border-ink-900/40',
        'focus:bg-cream-50 focus:ring-2 focus:ring-ink-900/5',
        className,
      )}
      {...rest}
    />
  );
});
