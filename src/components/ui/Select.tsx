import { forwardRef, type SelectHTMLAttributes } from 'react';
import { cn } from '@/utils/classNames';
import { Icon } from './Icon';

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement>;

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className, children, ...rest },
  ref,
) {
  return (
    <div className="relative inline-block w-full">
      <select
        ref={ref}
        className={cn(
          'w-full h-10 pl-3 pr-9 rounded-lg border border-ink-900/12 bg-cream-50/60 text-ink-650 text-sm appearance-none transition cursor-pointer',
          'focus:bg-cream-50 focus:border-ink-900/40 focus:ring-2 focus:ring-ink-900/5',
          className,
        )}
        {...rest}
      >
        {children}
      </select>
      <Icon
        name="chevron-down"
        size={16}
        className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-ink-500"
      />
    </div>
  );
});
