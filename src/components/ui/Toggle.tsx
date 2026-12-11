import { cn } from '@/utils/classNames';
import { Spinner } from './Spinner';

export interface ToggleProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
  disabled?: boolean;
  /** Shows a spinner in the knob and blocks input while a request is in flight. */
  loading?: boolean;
  ariaLabel?: string;
}

export function Toggle({ checked, onChange, label, disabled, loading, ariaLabel }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel ?? label}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative h-6 w-10 rounded-full transition border align-middle inline-flex items-center',
        checked ? 'border-transparent bg-emerald-500' : 'border-cream-300 bg-cream-200',
        disabled && !loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
      )}
    >
      <span
        className={cn(
          'absolute top-px left-px h-5 w-5 rounded-full bg-cream-50 shadow-soft transition-transform duration-200 grid place-items-center',
          checked && 'translate-x-4',
        )}
      >
        {loading && (
          <Spinner size={12} className={checked ? 'text-emerald-600' : 'text-ink-500'} />
        )}
      </span>
      {label && <span className="sr-only">{label}</span>}
    </button>
  );
}
