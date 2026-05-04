import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/utils/classNames';

export type BadgeTone = 'neutral' | 'accent' | 'ok' | 'low' | 'out' | 'ink';

const TONES: Record<BadgeTone, string> = {
  neutral: 'bg-cream-100 text-ink-700 border-cream-200',
  accent: '',
  ok: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  low: 'bg-amber-50 text-amber-800 border-amber-100',
  out: 'bg-red-50 text-red-700 border-red-100',
  ink: 'bg-ink-900 text-cream-50 border-ink-900',
};

export interface BadgeProps {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}

export function Badge({ tone = 'neutral', className, children }: BadgeProps) {
  const style: CSSProperties | undefined =
    tone === 'accent'
      ? {
          backgroundColor: 'var(--accent-50)',
          color: 'var(--accent-600)',
          borderColor: 'var(--accent-100)',
        }
      : undefined;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2 h-6 rounded-md text-xs font-medium border',
        TONES[tone],
        className,
      )}
      style={style}
    >
      {children}
    </span>
  );
}
