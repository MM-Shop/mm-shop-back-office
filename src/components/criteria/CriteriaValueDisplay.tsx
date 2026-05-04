import type { CriteriaValue } from './types';
import { Badge } from '@/components/ui/Badge';

export interface CriteriaValueDisplayProps {
  value: CriteriaValue | null | undefined;
  size?: number;
  showLabel?: boolean;
}

export function CriteriaValueDisplay({ value, size = 24, showLabel = false }: CriteriaValueDisplayProps) {
  if (!value) return <span className="text-sm text-ink-400">—</span>;

  if (value.valueType === 'color') {
    return (
      <span className="inline-flex items-center gap-1.5" title={value.label}>
        <span
          className="rounded-full ring-1 ring-ink-900/10 inline-block"
          style={{ background: value.hex, width: size, height: size }}
        />
        {showLabel && <span className="text-sm text-ink-700">{value.label}</span>}
      </span>
    );
  }

  if (value.valueType === 'boolean') {
    return <Badge tone={value.value ? 'ok' : 'neutral'}>{value.value ? 'Yes' : 'No'}</Badge>;
  }

  if (value.valueType === 'number') {
    return (
      <span className="text-sm text-ink-800">
        {value.value}
        {value.unit ? ` ${value.unit}` : ''}
      </span>
    );
  }

  return <span className="text-sm text-ink-800">{value.value}</span>;
}
