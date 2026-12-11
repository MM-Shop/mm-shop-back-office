import { Icon, type IconName } from '@/components/ui/Icon';
import { cn } from '@/utils/classNames';

export interface StatCardProps {
  label: string;
  value: string | number;
  delta?: string;
  deltaTone?: 'ok' | 'warn' | 'neutral';
  icon: IconName;
}

const DELTA_COLOR: Record<NonNullable<StatCardProps['deltaTone']>, string> = {
  ok: 'text-emerald-600',
  warn: 'text-amber-700',
  neutral: 'text-ink-500',
};

export function StatCard({ label, value, delta, deltaTone = 'neutral', icon }: StatCardProps) {
  return (
    <div className="rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-3">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs uppercase tracking-wider text-ink-500">{label}</span>
        <div className="h-7 w-7 grid place-items-center rounded-lg bg-cream-100 text-ink-600">
          <Icon name={icon} size={14} />
        </div>
      </div>
      <div className="font-display text-2xl leading-none">{value}</div>
      {delta && (
        <div className={cn('text-xs mt-1 truncate', DELTA_COLOR[deltaTone])}>{delta}</div>
      )}
    </div>
  );
}
