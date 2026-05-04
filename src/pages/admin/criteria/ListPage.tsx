import { useState } from 'react';
import {
  useDeleteCriteriaMutation,
  useGetCriteriaQuery,
} from '@/store/api/criteriaApi';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ErrorBlock } from '@/components/ui/ErrorBlock';
import { Icon } from '@/components/ui/Icon';
import { KebabMenu } from '@/components/ui/KebabMenu';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable } from '@/components/table/DataTable';
import type { CriteriaDefinition, ValueType } from '@/types/criteria';
import { CriterionModal } from './CriterionModal';

const TYPE_TONE: Record<ValueType, BadgeTone> = {
  color: 'accent',
  string: 'neutral',
  number: 'neutral',
  boolean: 'neutral',
};

function configSummary(c: CriteriaDefinition): string {
  const cfg = c.value_config ?? {};
  if (c.value_type === 'color') {
    const values = (cfg as { values?: unknown[] }).values;
    const count = Array.isArray(values) ? values.length : 0;
    return `${count} ${count === 1 ? 'colour' : 'colours'}`;
  }
  if (c.value_type === 'string') {
    const opts = (cfg as { options?: unknown[]; values?: unknown[] }).options ?? (cfg as { values?: unknown[] }).values;
    const count = Array.isArray(opts) ? opts.length : 0;
    const free = (cfg as { allowFreeform?: boolean }).allowFreeform === true;
    if (free && count === 0) return 'Free-form';
    if (free) return `${count} suggested + free-form`;
    return `${count} ${count === 1 ? 'option' : 'options'}`;
  }
  if (c.value_type === 'number') {
    const unit = (cfg as { unit?: unknown }).unit;
    return typeof unit === 'string' && unit ? `unit: ${unit}` : '—';
  }
  return 'Yes / No';
}

export default function CriteriaListPage() {
  const { data, isLoading, error, refetch } = useGetCriteriaQuery();
  const [deleteCriteria] = useDeleteCriteriaMutation();
  const toast = useToast();

  const [editing, setEditing] = useState<CriteriaDefinition | null>(null);
  const [creating, setCreating] = useState(false);
  const [confirm, setConfirm] = useState<CriteriaDefinition | null>(null);

  async function handleDelete() {
    if (!confirm) return;
    try {
      await deleteCriteria(confirm.id).unwrap();
      toast(`Criterion “${confirm.name}” deleted.`, 'ok');
    } catch {
      toast('Couldn’t delete — try again.', 'err');
    }
  }

  return (
    <>
      <PageHeader
        breadcrumb={[{ label: 'Admin', to: '/admin' }, { label: 'Criteria' }]}
        title="Criteria"
        subtitle="Reusable variant axes — colour, size, capacity, dishwasher-safe, etc."
        actions={
          <Button variant="accent" size="md" onClick={() => setCreating(true)}>
            <Icon name="plus" size={16} /> New criterion
          </Button>
        }
      />

      {error ? (
        <ErrorBlock onRetry={() => void refetch()} />
      ) : isLoading ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : (
        <DataTable
          rows={data ?? []}
          rowKey={(c) => c.id}
          empty="No criteria yet — create one to start defining variants."
          columns={[
            {
              header: 'Name',
              cell: (c) => (
                <div className="min-w-0">
                  <div className="font-medium text-ink-900 truncate">{c.name}</div>
                  <div className="text-xs text-ink-500 font-mono truncate">{c.slug}</div>
                </div>
              ),
            },
            {
              header: 'Type',
              className: 'w-32',
              cell: (c) => <Badge tone={TYPE_TONE[c.value_type]}>{c.value_type}</Badge>,
            },
            {
              header: 'Configuration',
              cell: (c) => <span className="text-sm text-ink-600">{configSummary(c)}</span>,
            },
            {
              header: 'Order',
              className: 'w-20',
              cell: (c) => <span className="text-ink-700">{c.sort_order}</span>,
            },
            {
              header: '',
              className: 'w-16 text-right',
              cell: (c) => (
                <KebabMenu
                  items={[
                    {
                      label: 'Edit',
                      icon: <Icon name="edit" size={14} />,
                      onClick: () => setEditing(c),
                    },
                    {
                      label: 'Delete',
                      icon: <Icon name="trash" size={14} />,
                      destructive: true,
                      onClick: () => setConfirm(c),
                    },
                  ]}
                />
              ),
            },
          ]}
        />
      )}

      <CriterionModal
        open={creating}
        target={null}
        onClose={() => setCreating(false)}
      />
      <CriterionModal
        open={!!editing}
        target={editing}
        // We don't currently fetch usage info; pass false. (TODO: wire when a usage endpoint lands.)
        inUse={false}
        onClose={() => setEditing(null)}
      />

      <ConfirmDialog
        open={!!confirm}
        title="Delete criterion?"
        body={
          confirm
            ? `“${confirm.name}” will be deleted. Any product groups using it will have it removed from their variants.`
            : ''
        }
        onClose={() => setConfirm(null)}
        onConfirm={handleDelete}
      />
    </>
  );
}
