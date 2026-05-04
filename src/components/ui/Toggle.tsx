import { cn } from '@/utils/classNames';

export interface ToggleProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
  disabled?: boolean;
  ariaLabel?: string;
}

export function Toggle({ checked, onChange, label, disabled, ariaLabel }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel ?? label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative h-6 w-10 rounded-full transition border align-middle inline-flex items-center',
        checked ? 'border-transparent bg-emerald-500' : 'border-cream-300 bg-cream-200',
        disabled && 'opacity-50 cursor-not-allowed',
      )}
    >
      <span
        className={cn(
          'absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-cream-50 shadow-soft transition-transform duration-200',
          checked && 'translate-x-4',
        )}
      />
      {label && <span className="sr-only">{label}</span>}
    </button>
  );
}
