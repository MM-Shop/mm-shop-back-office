import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  useDeleteProductMutation,
  useUpdateProductMutation,
} from '@/store/api/productsApi';
import { useGetProductGroupQuery } from '@/store/api/productGroupsApi';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ErrorBlock } from '@/components/ui/ErrorBlock';
import { Icon } from '@/components/ui/Icon';
import { KebabMenu } from '@/components/ui/KebabMenu';
import { ProductImage } from '@/components/ui/ProductImage';
import { Skeleton } from '@/components/ui/Skeleton';
import { Toggle } from '@/components/ui/Toggle';
import { useToast } from '@/components/ui/Toast';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable } from '@/components/table/DataTable';
import { CriteriaValueDisplay } from '@/components/criteria/CriteriaValueDisplay';
import { configFromApi, valueFromApi } from '@/components/criteria/types';
import { stockLabel } from '@/utils/format';
import { resolveImageUrl } from '@/utils/imageUrl';
import { hashGlyph } from '@/utils/productImage';
import type { ProductVariant } from '@/types/productGroup';

const STOCK_TONE: Record<'ok' | 'low' | 'out', BadgeTone> = {
  ok: 'ok',
  low: 'low',
  out: 'out',
};

export default function ProductGroupVariantsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const detailQ = useGetProductGroupQuery(id ?? '', { skip: !id });
  const [updateProduct] = useUpdateProductMutation();
  const [deleteProduct, deleteMut] = useDeleteProductMutation();
  const toast = useToast();

  const [confirm, setConfirm] = useState<ProductVariant | null>(null);
  const [pendingActiveId, setPendingActiveId] = useState<string | null>(null);

  if (!id) return null;

  if (detailQ.error) {
    return (
      <>
        <PageHeader
          breadcrumb={[
            { label: 'Admin', to: '/admin' },
            { label: 'Products', to: '/admin/product-groups' },
          ]}
          title="Couldn’t load variants"
        />
        <ErrorBlock onRetry={() => void detailQ.refetch()} />
      </>
    );
  }

  if (detailQ.isLoading || !detailQ.data) {
    return (
      <>
        <PageHeader
          breadcrumb={[
            { label: 'Admin', to: '/admin' },
            { label: 'Products', to: '/admin/product-groups' },
          ]}
          title="Variants"
        />
        <Skeleton className="h-64 rounded-2xl" />
      </>
    );
  }

  const detail = detailQ.data;

  async function toggleActive(v: ProductVariant) {
    if (!id) return;
    setPendingActiveId(v.id);
    try {
      await updateProduct({
        groupId: id,
        id: v.id,
        data: { isActive: !v.is_active },
      }).unwrap();
    } catch {
      toast('Couldn’t update — try again.', 'err');
    } finally {
      setPendingActiveId(null);
    }
  }

  async function handleDelete() {
    if (!confirm || !id) return;
    try {
      await deleteProduct({ groupId: id, id: confirm.id }).unwrap();
      toast(`Variant ${confirm.sku} deleted.`, 'ok');
    } catch {
      toast('Couldn’t delete — try again.', 'err');
    }
  }

  return (
    <>
      <PageHeader
        breadcrumb={[
          { label: 'Admin', to: '/admin' },
          { label: 'Products', to: '/admin/product-groups' },
          { label: detail.group.name, to: `/admin/product-groups/${id}` },
          { label: 'Variants' },
        ]}
        title={`Variants — ${detail.group.name}`}
        subtitle={`${detail.variants.length} ${detail.variants.length === 1 ? 'variant' : 'variants'}`}
        actions={
          <ButtonLink
            to={`/admin/product-groups/${id}/variants/new`}
            variant="accent"
            size="md"
          >
            <Icon name="plus" size={16} /> New variant
          </ButtonLink>
        }
      />

      {detail.variants.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-cream-300 p-16 text-center">
          <Icon name="layers" size={32} className="mx-auto text-ink-400 mb-3" />
          <div className="font-display text-2xl mb-1">No variants yet</div>
          <p className="text-sm text-ink-500 mb-4">
            Make sure the group has at least one criterion assigned, then create your first variant.
          </p>
          <ButtonLink
            to={`/admin/product-groups/${id}/variants/new`}
            variant="accent"
          >
            <Icon name="plus" size={16} /> Create your first variant
          </ButtonLink>
        </div>
      ) : (
        <DataTable
          rows={detail.variants}
          rowKey={(v) => v.id}
          onRowClick={(v) => navigate(`/admin/product-groups/${id}/variants/${v.id}`)}
          columns={[
            {
              header: '',
              className: 'w-16 !pl-5 !pr-2',
              cell: (v) =>
                v.images[0] ? (
                  <img
                    src={resolveImageUrl(v.images[0].url)}
                    alt={v.name}
                    className="h-12 w-12 rounded-lg object-cover bg-cream-100 shrink-0"
                  />
                ) : (
                  <ProductImage
                    image={hashGlyph(detail.group.slug)}
                    className="h-12 w-12 rounded-lg shrink-0"
                    size={48}
                  />
                ),
            },
            {
              header: 'SKU',
              className: 'w-44',
              cell: (v) => <span className="font-mono text-xs text-ink-700">{v.sku}</span>,
            },
            ...detail.criteriaConfig.map((c) => ({
              header: c.name,
              cell: (v: ProductVariant) => {
                const cfg = configFromApi({
                  slug: c.slug,
                  name: c.name,
                  value_type: c.value_type as 'string' | 'number' | 'color' | 'boolean',
                  value_config: c.value_config,
                });
                const cv = valueFromApi(
                  (v.criteria as Record<string, Record<string, unknown> | undefined>)[c.slug] ?? null,
                  cfg,
                );
                return (
                  <CriteriaValueDisplay
                    value={cv}
                    size={18}
                    showLabel={c.value_type === 'color'}
                  />
                );
              },
            })),
            {
              header: 'Stock',
              className: 'w-36',
              cell: (v) => {
                const { tone } = stockLabel(v.stock_qty);
                return (
                  <Badge tone={STOCK_TONE[tone]}>
                    {v.stock_qty} · {tone === 'ok' ? 'ok' : tone === 'low' ? 'low' : 'out'}
                  </Badge>
                );
              },
            },
            {
              header: 'Active',
              className: 'w-20',
              cell: (v) => (
                <div onClick={(e) => e.stopPropagation()}>
                  <Toggle
                    checked={v.is_active}
                    onChange={() => toggleActive(v)}
                    disabled={pendingActiveId === v.id}
                    ariaLabel={`Toggle active for ${v.sku}`}
                  />
                </div>
              ),
            },
            {
              header: '',
              className: 'w-16 text-right',
              cell: (v) => (
                <div onClick={(e) => e.stopPropagation()}>
                  <KebabMenu
                    items={[
                      {
                        label: 'Edit',
                        icon: <Icon name="edit" size={14} />,
                        onClick: () => navigate(`/admin/product-groups/${id}/variants/${v.id}`),
                      },
                      {
                        label: 'Delete',
                        icon: <Icon name="trash" size={14} />,
                        destructive: true,
                        onClick: () => setConfirm(v),
                      },
                    ]}
                  />
                </div>
              ),
            },
          ]}
        />
      )}

      <ConfirmDialog
        open={!!confirm}
        title="Delete variant?"
        body={confirm ? `${confirm.sku} will be permanently deleted.` : ''}
        onClose={() => setConfirm(null)}
        onConfirm={handleDelete}
      />

      {/* Just to silence unused import for deleteMut.isLoading; the kebab close handles this. */}
      <span className="hidden">{deleteMut.isLoading ? 'deleting' : ''}</span>
    </>
  );
}
