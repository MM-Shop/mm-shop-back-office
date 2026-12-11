import { useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate, useParams } from 'react-router-dom';
import { useGetProductGroupQuery } from '@/store/api/productGroupsApi';
import {
  useCreateProductMutation,
  useGetProductsQuery,
  useUpdateProductMutation,
} from '@/store/api/productsApi';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ErrorBlock } from '@/components/ui/ErrorBlock';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { Toggle } from '@/components/ui/Toggle';
import { useToast } from '@/components/ui/Toast';
import { PageHeader } from '@/components/layout/PageHeader';
import { FormField } from '@/components/form/FormField';
import { CriteriaValueInput } from '@/components/criteria/CriteriaValueInput';
import { VariantImageUploader } from '@/components/admin/VariantImageUploader';
import {
  configFromApi,
  criteriaValuesEqual,
  valueFromApi,
  valueToApi,
  type CriteriaValue,
  type CriterionConfig,
} from '@/components/criteria/types';
import { useDirtyGuard } from '@/hooks/useDirtyGuard';
import { skuSchema } from '@/api/schemas';
import { generateSku } from '@/utils/sku';
import { cn } from '@/utils/classNames';
import type { ProductWithCriteria } from '@/types/product';

interface FormState {
  sku: string;
  name: string;
  stockQty: number | null;
  isActive: boolean;
  criteria: Record<string, CriteriaValue | null>;
}

export default function VariantEditPage() {
  const { id: groupId, variantId } = useParams<{ id: string; variantId?: string }>();
  const navigate = useNavigate();
  const toast = useToast();

  const detailQ = useGetProductGroupQuery(groupId ?? '', { skip: !groupId });
  const productsQ = useGetProductsQuery(groupId ?? '', { skip: !groupId });
  const [createProduct, createMut] = useCreateProductMutation();
  const [updateProduct, updateMut] = useUpdateProductMutation();

  const editing = !!variantId;
  const submitting = createMut.isLoading || updateMut.isLoading;

  const [form, setForm] = useState<FormState | null>(null);
  const [dirty, setDirty] = useState(false);
  const [skuError, setSkuError] = useState<string | null>(null);

  // Stable list of criterion configs converted from raw API shapes
  const configs: CriterionConfig[] = useMemo(() => {
    if (!detailQ.data) return [];
    return detailQ.data.criteriaConfig.map((c) =>
      configFromApi({
        slug: c.slug,
        name: c.name,
        value_type: c.value_type as 'string' | 'number' | 'color' | 'boolean',
        value_config: c.value_config,
      }),
    );
  }, [detailQ.data]);

  // Initialise form once data is available
  useEffect(() => {
    if (!detailQ.data || form) return;
    const groupSlug = detailQ.data.group.slug;
    if (editing) {
      const v = detailQ.data.variants.find((x) => x.id === variantId);
      if (!v) {
        // Variant doesn't exist; bounce back
        toast('Variant not found.', 'err');
        navigate(`/admin/product-groups/${groupId}/variants`);
        return;
      }
      const criteria: Record<string, CriteriaValue | null> = {};
      for (const cfg of configs) {
        const raw = (v.criteria as Record<string, Record<string, unknown> | undefined>)[cfg.slug] ?? null;
        criteria[cfg.slug] = valueFromApi(raw, cfg);
      }
      setForm({
        sku: v.sku,
        name: v.name,
        stockQty: v.stock_qty,
        isActive: v.is_active,
        criteria,
      });
    } else {
      const criteria: Record<string, CriteriaValue | null> = {};
      for (const cfg of configs) criteria[cfg.slug] = null;
      setForm({
        sku: generateSku(groupSlug),
        name: detailQ.data.group.name,
        stockQty: 1,
        isActive: true,
        criteria,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detailQ.data, configs.length]);

  useDirtyGuard(dirty);

  if (detailQ.error) {
    return (
      <>
        <PageHeader title="Couldn’t load group" />
        <ErrorBlock onRetry={() => void detailQ.refetch()} />
      </>
    );
  }

  if (detailQ.isLoading || !detailQ.data || !form) {
    return (
      <>
        <PageHeader title={editing ? 'Edit variant' : 'New variant'} />
        <Skeleton className="h-96 rounded-2xl" />
      </>
    );
  }

  const detail = detailQ.data;
  const otherVariants =
    productsQ.data?.filter((p) => !editing || p.id !== variantId) ?? [];

  const conflict = detectConflict(otherVariants, configs, form.criteria);
  const allCriteriaSet = configs.every((cfg) => form.criteria[cfg.slug] !== null);
  const skuValid = skuSchema.safeParse(form.sku).success;
  const stockQtyValid = form.stockQty !== null && form.stockQty >= 0;
  const canSave =
    skuValid &&
    stockQtyValid &&
    form.name.trim().length > 0 &&
    allCriteriaSet &&
    !conflict;

  function update(patch: Partial<FormState>) {
    setForm((prev) => (prev ? { ...prev, ...patch } : prev));
    setDirty(true);
  }
  function setCriterion(slug: string, value: CriteriaValue) {
    setForm((prev) => (prev ? { ...prev, criteria: { ...prev.criteria, [slug]: value } } : prev));
    setDirty(true);
  }

  async function onSave() {
    if (!groupId || !canSave) return;
    setSkuError(null);

    const criteriaValues = configs
      .map((cfg) => {
        const cv = form!.criteria[cfg.slug];
        if (!cv) return null;
        const cdId = detail.criteriaConfig.find((c) => c.slug === cfg.slug)?.criteria_definition_id;
        if (!cdId) return null;
        return { criteriaDefinitionId: cdId, value: valueToApi(cv) };
      })
      .filter((x): x is { criteriaDefinitionId: string; value: Record<string, unknown> } => x !== null);

    try {
      const stockQty = form!.stockQty ?? 0;
      if (editing && variantId) {
        await updateProduct({
          groupId,
          id: variantId,
          data: {
            sku: form!.sku,
            name: form!.name,
            stockQty,
            isActive: form!.isActive,
            criteriaValues,
          },
        }).unwrap();
        toast('Variant saved.', 'ok');
      } else {
        await createProduct({
          groupId,
          data: {
            productGroupId: groupId,
            sku: form!.sku,
            name: form!.name,
            stockQty,
            isActive: form!.isActive,
            criteriaValues,
          },
        }).unwrap();
        toast('Variant created.', 'ok');
      }
      flushSync(() => setDirty(false));
      navigate(`/admin/product-groups/${groupId}/variants`);
    } catch (err: unknown) {
      const e = err as { status?: number; data?: { error?: string } };
      if (e.status === 409 && e.data?.error?.toLowerCase().includes('sku')) {
        setSkuError('A variant with this SKU already exists.');
      } else {
        toast('Couldn’t save — try again.', 'err');
      }
    }
  }

  return (
    <>
      <PageHeader
        breadcrumb={[
          { label: 'Admin', to: '/admin' },
          { label: 'Products', to: '/admin/product-groups' },
          { label: detail.group.name, to: `/admin/product-groups/${groupId}` },
          {
            label: 'Variants',
            to: `/admin/product-groups/${groupId}/variants`,
          },
          { label: editing ? form.sku || 'Edit' : 'New variant' },
        ]}
        title={editing ? 'Edit variant' : 'New variant'}
        actions={
          <>
            <Button
              variant="ghost"
              onClick={() => navigate(`/admin/product-groups/${groupId}/variants`)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button variant="accent" onClick={onSave} disabled={!canSave} loading={submitting}>
              {submitting ? 'Saving…' : editing ? 'Save variant' : 'Create variant'}
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
          <section className="rounded-2xl border border-cream-200 bg-cream-50 p-6">
            <h3 className="font-display text-xl mb-4">Identity</h3>
            <div className="grid grid-cols-2 gap-3">
              <FormField
                label="SKU"
                required
                error={skuError ?? (skuValid ? undefined : 'Use uppercase letters, digits, and dashes (3–30 chars).')}
                hint={
                  <button
                    type="button"
                    onClick={() => update({ sku: generateSku(detail.group.slug) })}
                    className="text-accent hover:text-clay-700"
                  >
                    Auto-generate
                  </button>
                }
              >
                <Input
                  value={form.sku}
                  onChange={(e) => update({ sku: e.target.value.toUpperCase() })}
                  className="font-mono"
                />
              </FormField>
              <FormField label="Variant name" required>
                <Input value={form.name} onChange={(e) => update({ name: e.target.value })} />
              </FormField>
              <FormField label="Stock quantity" required>
                <Input
                  type="number"
                  min="0"
                  value={form.stockQty ?? ''}
                  placeholder="0"
                  onChange={(e) => {
                    const raw = e.target.value;
                    if (raw === '') return update({ stockQty: null });
                    const n = parseInt(raw, 10);
                    update({ stockQty: Number.isNaN(n) ? null : n });
                  }}
                />
              </FormField>
            </div>
          </section>

          <section className="rounded-2xl border border-cream-200 bg-cream-50 p-6">
            <h3 className="font-display text-xl mb-1">Images</h3>
            <p className="text-sm text-ink-500 mb-4">
              Up to 6 images. Drag to reorder — the first one is the primary.
            </p>
            {editing && variantId ? (
              <VariantImageUploader productId={variantId} groupId={groupId} />
            ) : (
              <div className="rounded-lg bg-cream-100 p-4 text-sm text-ink-700">
                Save the variant first, then come back to add images.
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-cream-200 bg-cream-50 p-6">
            <h3 className="font-display text-xl mb-1">Criteria values</h3>
            <p className="text-sm text-ink-500 mb-5">
              Set what makes this variant unique within {detail.group.name}.
            </p>
            {configs.length === 0 ? (
              <div className="rounded-lg bg-cream-100 p-4 text-sm text-ink-700">
                No criteria are assigned to this group yet. Add some on the group's edit page first.
              </div>
            ) : (
              <div className="flex flex-col gap-5">
                {configs.map((cfg) => (
                  <FormField key={cfg.slug} label={cfg.name} hint={cfg.valueType}>
                    <CriteriaValueInput
                      config={cfg}
                      value={form.criteria[cfg.slug]}
                      onChange={(v) => setCriterion(cfg.slug, v)}
                      disabled={submitting}
                    />
                  </FormField>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="col-span-12 lg:col-span-4">
          <div className="lg:sticky lg:top-24 flex flex-col gap-6">
            <section className="rounded-2xl border border-cream-200 bg-cream-50 p-6">
              <h3 className="font-display text-xl mb-4">Status</h3>
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-ink-700">Active</span>
                <Toggle checked={form.isActive} onChange={(v) => update({ isActive: v })} />
              </div>
              <div className="rounded-lg bg-cream-100 p-3 text-xs text-ink-600 leading-relaxed">
                <strong className="text-ink-800">Tip:</strong> turn off Active to keep the variant
                on file but hide it from the storefront.
              </div>
            </section>

            <section className="rounded-2xl border border-cream-200 bg-cream-50 p-6">
              <h3 className="font-display text-xl mb-3">Preview</h3>
              <div className="font-display text-2xl mb-2 text-pretty">
                {form.name || 'Unnamed variant'}
              </div>
              <Badge tone={(form.stockQty ?? 0) > 0 ? 'ok' : 'out'}>
                {(form.stockQty ?? 0) > 0 ? `${form.stockQty} in stock` : 'Out of stock'}
              </Badge>
            </section>

            <section
              className={cn(
                'rounded-2xl border p-6',
                conflict ? 'border-red-200 bg-red-50/40' : 'border-cream-200 bg-cream-50',
              )}
            >
              <h3 className="font-display text-xl mb-2">
                {conflict ? 'Conflict detected' : 'Conflict checker'}
              </h3>
              {conflict ? (
                <p className="text-sm text-red-700 text-pretty">
                  This combination already exists as <span className="font-mono">{conflict.sku}</span>.
                  Change at least one criterion before saving.
                </p>
              ) : !allCriteriaSet ? (
                <p className="text-sm text-ink-600 text-pretty">
                  Set every criterion to enable saving.
                </p>
              ) : (
                <p className="text-sm text-emerald-700 text-pretty">
                  Combination is unique within this group.
                </p>
              )}
            </section>
          </div>
        </div>
      </div>
    </>
  );
}

function detectConflict(
  others: ProductWithCriteria[],
  configs: CriterionConfig[],
  criteria: Record<string, CriteriaValue | null>,
): ProductWithCriteria | null {
  // Only meaningful when every criterion is set
  if (configs.length === 0 || configs.some((c) => criteria[c.slug] === null)) return null;
  for (const other of others) {
    let allMatch = true;
    for (const cfg of configs) {
      const raw = (other.criteria as Record<string, Record<string, unknown> | undefined>)[cfg.slug] ?? null;
      const otherCv = valueFromApi(raw, cfg);
      const myCv = criteria[cfg.slug];
      if (!otherCv || !myCv || !criteriaValuesEqual(otherCv, myCv)) {
        allMatch = false;
        break;
      }
    }
    if (allMatch) return other;
  }
  return null;
}
