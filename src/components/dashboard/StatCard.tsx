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
    <div className="rounded-2xl border border-cream-200 bg-cream-50 p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs uppercase tracking-wider text-ink-500">{label}</span>
        <div className="h-8 w-8 grid place-items-center rounded-lg bg-cream-100 text-ink-600">
          <Icon name={icon} size={16} />
        </div>
      </div>
      <div className="font-display text-4xl leading-none">{value}</div>
      {delta && (
        <div className={cn('text-xs mt-2', DELTA_COLOR[deltaTone])}>{delta}</div>
      )}
    </div>
  );
}
