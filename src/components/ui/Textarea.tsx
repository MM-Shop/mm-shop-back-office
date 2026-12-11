import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/utils/classNames';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { className, error, rows = 4, ...rest },
  ref,
) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      className={cn(
        'w-full px-3 py-2 rounded-lg border bg-cream-50/60 text-ink-650 text-sm placeholder:text-ink-400 transition resize-y',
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
