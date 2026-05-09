import { forwardRef, useId, type InputHTMLAttributes } from 'react';
import { cn } from '@/utils/classNames';

export interface ColorPickerProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'onChange' | 'size'> {
  value: string;
  onChange: (hex: string) => void;
  size?: number;
}

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

export const ColorPicker = forwardRef<HTMLInputElement, ColorPickerProps>(function ColorPicker(
  { value, onChange, disabled, className, size = 36, ...rest },
  ref,
) {
  const id = useId();
  const valid = HEX_RE.test(value);
  const swatchColor = valid ? value : '#ffffff';

  return (
    <label
      htmlFor={rest.id ?? id}
      className={cn(
        'relative inline-block shrink-0 rounded-lg border border-cream-300 overflow-hidden',
        disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
        !valid && 'bg-[repeating-linear-gradient(45deg,#f3eee5_0_6px,#fff_6px_12px)]',
        className,
      )}
      style={{ width: size, height: size, background: valid ? swatchColor : undefined }}
      aria-label="Pick colour"
    >
      <input
        ref={ref}
        id={rest.id ?? id}
        type="color"
        value={swatchColor}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value.toLowerCase())}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        {...rest}
      />
    </label>
  );
});
