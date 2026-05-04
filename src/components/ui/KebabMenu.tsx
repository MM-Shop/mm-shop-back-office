import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/utils/classNames';
import { Icon } from './Icon';

export interface KebabMenuItem {
  label: string;
  onClick: () => void;
  icon?: ReactNode;
  destructive?: boolean;
  disabled?: boolean;
}

export interface KebabMenuProps {
  items: KebabMenuItem[];
  ariaLabel?: string;
}

export function KebabMenu({ items, ariaLabel = 'Actions' }: KebabMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((o) => !o);
        }}
        className="h-8 w-8 grid place-items-center rounded-lg hover:bg-cream-100 text-ink-600"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <circle cx="12" cy="5" r="1.5" />
          <circle cx="12" cy="12" r="1.5" />
          <circle cx="12" cy="19" r="1.5" />
        </svg>
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-1 min-w-44 rounded-xl bg-cream-50 border border-cream-200 shadow-card py-1 z-40"
          onClick={(e) => e.stopPropagation()}
        >
          {items.map((it, i) => (
            <button
              key={i}
              type="button"
              role="menuitem"
              disabled={it.disabled}
              onClick={() => {
                setOpen(false);
                it.onClick();
              }}
              className={cn(
                'w-full text-left flex items-center gap-2 px-3 h-9 text-sm transition disabled:opacity-50 disabled:cursor-not-allowed',
                it.destructive
                  ? 'text-red-600 hover:bg-red-50'
                  : 'text-ink-700 hover:bg-cream-100',
              )}
            >
              {it.icon ?? <Icon name={it.destructive ? 'trash' : 'edit'} size={14} />}
              {it.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
