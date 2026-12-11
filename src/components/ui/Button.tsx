import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react';
import { cn } from '@/utils/classNames';
import { Spinner } from './Spinner';

export type ButtonVariant =
  | 'primary'
  | 'accent'
  | 'secondary'
  | 'ghost'
  | 'outline'
  | 'danger'
  | 'danger-outline';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Shows a spinner and disables the button while a request is in flight. */
  loading?: boolean;
  children?: ReactNode;
}

const BASE =
  'inline-flex items-center justify-center gap-2 font-medium rounded-lg transition select-none disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap';

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
};

export const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-ink-900 text-cream-50 hover:bg-ink-800 active:scale-[.98]',
  accent: 'text-cream-50 active:scale-[.98] hover:bg-accent-600',
  secondary: 'bg-cream-100 text-ink-900 hover:bg-cream-200 border border-cream-200',
  ghost: 'text-ink-700 hover:bg-cream-100',
  outline: 'border border-ink-900/15 text-ink-900 hover:bg-cream-100',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  'danger-outline': 'border border-red-200 text-red-700 hover:bg-red-50',
};

export function buildButtonClasses(
  variant: ButtonVariant,
  size: ButtonSize,
  className?: string,
): string {
  return cn(BASE, SIZES[size], VARIANTS[variant], className);
}

export function buttonInlineStyle(variant: ButtonVariant): CSSProperties | undefined {
  return variant === 'accent' ? { backgroundColor: 'var(--accent)' } : undefined;
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  loading = false,
  disabled,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={buildButtonClasses(variant, size, cn(loading && 'cursor-wait', className))}
      style={buttonInlineStyle(variant)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && <Spinner size={size === 'sm' ? 14 : 16} />}
      {children}
    </button>
  );
}
