import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  useDeleteProductGroupMutation,
  useGetProductGroupQuery,
  useUpdateGroupCriteriaMutation,
  useUpdateProductGroupMutation,
} from '@/store/api/productGroupsApi';
import {
  useGetProductGroupTranslationsQuery,
  useUpsertProductGroupTranslationMutation,
  useDeleteProductGroupTranslationMutation,
} from '@/store/api/translationsApi';
import { TranslationSection } from '@/components/admin/TranslationSection';
import { useGetCategoriesQuery } from '@/store/api/categoriesApi';
import { useGetCriteriaQuery } from '@/store/api/criteriaApi';
import { productGroupFormSchema, type ProductGroupFormValues } from '@/api/schemas';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ErrorBlock } from '@/components/ui/ErrorBlock';
import { Icon } from '@/components/ui/Icon';
import { Input } from '@/components/ui/Input';
import { ProductImage } from '@/components/ui/ProductImage';
import { Skeleton } from '@/components/ui/Skeleton';
import { Textarea } from '@/components/ui/Textarea';
import { Toggle } from '@/components/ui/Toggle';
import { useToast } from '@/components/ui/Toast';
import { PageHeader } from '@/components/layout/PageHeader';
import { FormField } from '@/components/form/FormField';
import { CriteriaValueDisplay } from '@/components/criteria/CriteriaValueDisplay';
import { configFromApi, valueFromApi } from '@/components/criteria/types';
import { useDirtyGuard } from '@/hooks/useDirtyGuard';
import { hashGlyph } from '@/utils/productImage';
import { resolveImageUrl } from '@/utils/imageUrl';
import { slugify } from '@/utils/slug';
import { cn } from '@/utils/classNames';
import type { CategoryTreeNode } from '@/types/category';

function flatten(nodes: CategoryTreeNode[], depth = 0): { id: string; label: string; slug: string }[] {
  const out: { id: string; label: string; slug: string }[] = [];
  for (const n of nodes) {
    out.push({ id: n.id, label: `${'— '.repeat(depth)}${n.name}`, slug: n.slug });
    out.push(...flatten(n.children, depth + 1));
  }
  return out;
}

export default function ProductGroupEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();

  const detailQ = useGetProductGroupQuery(id ?? '', { skip: !id });
  const catsQ = useGetCategoriesQuery();
  const critsQ = useGetCriteriaQuery();
  const [updateGroup, updateMut] = useUpdateProductGroupMutation();
  const [updateCriteria, criteriaMut] = useUpdateGroupCriteriaMutation();
  const [deleteGroup, deleteMut] = useDeleteProductGroupMutation();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const translationsQ = useGetProductGroupTranslationsQuery(id ?? '', { skip: !id });
  const [upsertTranslation, upsertTranslationMut] = useUpsertProductGroupTranslationMutation();
  const [deleteTranslation, deleteTranslationMut] = useDeleteProductGroupTranslationMutation();

  const flatCats = catsQ.data ? flatten(catsQ.data) : [];

  const form = useForm<ProductGroupFormValues>({
    resolver: zodResolver(productGroupFormSchema),
    defaultValues: {
      name: '',
      slug: '',
      code: '',
      categoryId: '',
      description: null,
      showOnHome: false,
      isActive: true,
      criteriaIds: [],
    },
  });
  const [codeError, setCodeError] = useState<string | null>(null);

  const detail = detailQ.data;
  // Cover = first image of the first variant, embedded in the detail response.
  const coverUrl = detail?.variants[0]?.images?.[0]?.url ?? null;

  useEffect(() => {
    if (detail) {
      form.reset({
        name: detail.group.name,
        slug: detail.group.slug,
        code: detail.group.code,
        categoryId: detail.group.category_id,
        description: detail.group.description,
        showOnHome: detail.group.show_on_home,
        isActive: detail.group.is_active,
        criteriaIds: detail.criteriaConfig.map((c) => c.criteria_definition_id),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detail?.group.id]);

  useDirtyGuard(form.formState.isDirty);

  const slugInputProps = useMemo(() => form.register('slug'), [form]);
  const selectedCriteriaIds = form.watch('criteriaIds') ?? [];

  function regenerateSlug() {
    const name = form.getValues('name');
    if (name) form.setValue('slug', slugify(name), { shouldDirty: true });
  }

  function toggleCriterion(critId: string) {
    const next = selectedCriteriaIds.includes(critId)
      ? selectedCriteriaIds.filter((c) => c !== critId)
      : [...selectedCriteriaIds, critId];
    form.setValue('criteriaIds', next, { shouldDirty: true });
  }

  async function onSave(values: ProductGroupFormValues) {
    if (!id || !detail) return;
    setCodeError(null);
    try {
      await updateGroup({
        id,
        data: {
          name: values.name,
          slug: values.slug,
          code: values.code,
          categoryId: values.categoryId,
          description: values.description ?? null,
          showOnHome: values.showOnHome,
          isActive: values.isActive,
        },
      }).unwrap();

      // Update criteria assignments separately. Send the full set in user-defined order.
      const next = (values.criteriaIds ?? []).map((cid, sortOrder) => ({
        criteriaDefinitionId: cid,
        sortOrder,
      }));
      await updateCriteria({ groupId: id, data: { criteria: next } }).unwrap();

      toast('Group saved.', 'ok');
      form.reset(values, { keepValues: true });
    } catch (err: unknown) {
      const e = err as { status?: number; data?: { details?: string } };
      if (e.status === 409 && e.data?.details === 'product_groups_code_key') {
        setCodeError('A product with this code already exists.');
      } else {
        toast('Couldn’t save — try again.', 'err');
      }
    }
  }

  async function handleDelete() {
    if (!id) return;
    try {
      await deleteGroup(id).unwrap();
      toast('Product group deleted.', 'ok');
      navigate('/admin/product-groups');
    } catch {
      toast('Couldn’t delete — try again.', 'err');
    }
  }

  if (!id) return null;

  if (detailQ.error) {
    return (
      <>
        <PageHeader
          breadcrumb={[
            { label: 'Admin', to: '/admin' },
            { label: 'Products', to: '/admin/product-groups' },
          ]}
          title="Couldn’t load group"
        />
        <ErrorBlock onRetry={() => void detailQ.refetch()} />
      </>
    );
  }

  if (detailQ.isLoading || !detail) {
    return (
      <>
        <PageHeader
          breadcrumb={[
            { label: 'Admin', to: '/admin' },
            { label: 'Products', to: '/admin/product-groups' },
          ]}
          title="…"
        />
        <Skeleton className="h-96 rounded-2xl" />
      </>
    );
  }

  const submitting = updateMut.isLoading || criteriaMut.isLoading;
  const totalStock = detail.variants.reduce((s, v) => s + v.stock_qty, 0);
  const lowStock = detail.variants.filter((v) => v.stock_qty > 0 && v.stock_qty <= 5).length;
  const outOfStock = detail.variants.filter((v) => v.stock_qty <= 0).length;
  const groupCat = flatCats.find((c) => c.id === detail.group.category_id);
  const img = hashGlyph(detail.group.slug, groupCat?.slug);

  return (
    <>
      <PageHeader
        breadcrumb={[
          { label: 'Admin', to: '/admin' },
          { label: 'Products', to: '/admin/product-groups' },
          { label: detail.group.name },
        ]}
        title={detail.group.name}
        subtitle={`${detail.variants.length} variants · ${detail.criteriaConfig.length} criteria`}
        actions={
          <>
            <ButtonLink
              to={`/admin/product-groups/${id}/variants`}
              variant="outline"
              size="md"
            >
              <Icon name="layers" size={16} /> Manage variants ({detail.variants.length})
            </ButtonLink>
            <Button
              variant="accent"
              size="md"
              onClick={form.handleSubmit(onSave)}
              disabled={!form.formState.isDirty}
              loading={submitting}
            >
              {submitting ? 'Saving…' : 'Save changes'}
            </Button>
          </>
        }
      />

      <form onSubmit={form.handleSubmit(onSave)} className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
          <section className="rounded-2xl border border-cream-200 bg-cream-50 p-6">
            <h3 className="font-display text-xl mb-4">Details</h3>
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Name" required error={form.formState.errors.name?.message}>
                  <Input {...form.register('name')} />
                </FormField>
                <FormField label="Slug" required error={form.formState.errors.slug?.message}>
                  <div className="flex gap-2">
                    <Input {...slugInputProps} className="font-mono flex-1" />
                    <button
                      type="button"
                      onClick={regenerateSlug}
                      className="h-10 px-3 rounded-lg border border-cream-200 text-sm text-ink-700 hover:bg-cream-100 whitespace-nowrap"
                    >
                      Regenerate
                    </button>
                  </div>
                </FormField>
                <FormField
                  label="Code"
                  required
                  error={codeError ?? form.formState.errors.code?.message}
                  hint="Internal company identifier"
                >
                  <Input
                    {...form.register('code', {
                      onChange: (e) => {
                        setCodeError(null);
                        e.target.value = e.target.value.toUpperCase();
                      },
                    })}
                    className="font-mono"
                  />
                </FormField>
              </div>
              <FormField label="Category" required error={form.formState.errors.categoryId?.message}>
                <select
                  className="w-full h-10 pl-3 pr-9 rounded-lg border border-ink-900/12 bg-cream-50/60 text-ink-900 text-sm transition focus:bg-cream-50 focus:border-ink-900/40 focus:ring-2 focus:ring-ink-900/5"
                  {...form.register('categoryId')}
                >
                  {flatCats.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField label="Description">
                <Textarea
                  rows={4}
                  {...form.register('description', {
                    setValueAs: (v) => (v === '' ? null : v),
                  })}
                />
              </FormField>
              <FormField
                label="Active"
                hint="When off, the product is hidden from the storefront entirely."
              >
                <Toggle
                  checked={form.watch('isActive')}
                  onChange={(next) => form.setValue('isActive', next, { shouldDirty: true })}
                  ariaLabel="Active"
                />
              </FormField>
              <FormField
                label="Show on home"
                hint="When on, this product appears on the storefront home page."
              >
                <Toggle
                  checked={form.watch('showOnHome')}
                  onChange={(next) => form.setValue('showOnHome', next, { shouldDirty: true })}
                  ariaLabel="Show on home"
                />
              </FormField>
            </div>
          </section>

          <section className="rounded-2xl border border-cream-200 bg-cream-50 p-6">
            <h3 className="font-display text-xl mb-1">Translations</h3>
            <p className="text-sm text-ink-500 mb-4">
              Provide translated name and description for each supported language.
            </p>
            <TranslationSection
              translations={translationsQ.data ?? []}
              fields="name-and-description"
              onUpsert={async (locale, name, description) => {
                await upsertTranslation({ groupId: id!, locale, data: { name, description } }).unwrap();
                toast('Translation saved.', 'ok');
              }}
              onDelete={async (locale) => {
                await deleteTranslation({ groupId: id!, locale }).unwrap();
                toast('Translation removed.', 'ok');
              }}
              isUpsertLoading={upsertTranslationMut.isLoading}
              isDeleteLoading={deleteTranslationMut.isLoading}
            />
          </section>

          <section className="rounded-2xl border border-cream-200 bg-cream-50 p-6">
            <h3 className="font-display text-xl mb-1">Variant axes</h3>
            <p className="text-sm text-ink-500 mb-4">
              Pick which criteria distinguish variants in this group. Removing a criterion that
              variants reference will clear those values.
            </p>
            {critsQ.isLoading ? (
              <Skeleton className="h-40" />
            ) : !critsQ.data || critsQ.data.length === 0 ? (
              <div className="text-sm text-ink-500">
                No criteria defined yet. <Link to="/admin/criteria" className="text-accent">Create one</Link> first.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {critsQ.data.map((c) => {
                  const checked = selectedCriteriaIds.includes(c.id);
                  return (
                    <label
                      key={c.id}
                      className={cn(
                        'flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition',
                        checked
                          ? 'border-ink-900 bg-cream-100'
                          : 'border-cream-200 hover:border-cream-300',
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCriterion(c.id)}
                        style={{ accentColor: 'var(--accent)' }}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-ink-900 truncate">{c.name}</div>
                        <div className="text-xs text-ink-500 font-mono truncate">
                          {c.slug} · {c.value_type}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-cream-200 bg-cream-50 overflow-hidden">
            <div className="px-6 py-4 border-b border-cream-200 flex items-center justify-between">
              <h3 className="font-display text-xl">Variants ({detail.variants.length})</h3>
              <ButtonLink
                to={`/admin/product-groups/${id}/variants`}
                variant="ghost"
                size="sm"
              >
                View all <Icon name="chevron-right" size={14} />
              </ButtonLink>
            </div>
            {detail.variants.length === 0 ? (
              <div className="p-6 text-center text-ink-500 text-sm">
                No variants yet. Add criteria above, then create variants from the Variants page.
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-cream-100/50 text-ink-500 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="pl-5 pr-2 py-3 font-medium w-16"></th>
                    <th className="text-left px-5 py-3 font-medium">SKU</th>
                    {detail.criteriaConfig.map((c) => (
                      <th key={c.slug} className="text-left px-5 py-3 font-medium">
                        {c.name}
                      </th>
                    ))}
                    <th className="text-right px-5 py-3 font-medium">Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-200">
                  {detail.variants.slice(0, 5).map((v) => (
                    <tr key={v.id} className="hover:bg-cream-100/40 transition">
                      <td className="pl-5 pr-2 py-3 w-16">
                        {v.images[0] ? (
                          <img
                            src={resolveImageUrl(v.images[0].url)}
                            alt={v.name}
                            className="h-12 w-12 rounded-lg object-cover bg-cream-100 shrink-0"
                          />
                        ) : (
                          <ProductImage
                            image={img}
                            className="h-12 w-12 rounded-lg shrink-0"
                            size={48}
                          />
                        )}
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-ink-700">{v.sku}</td>
                      {detail.criteriaConfig.map((c) => {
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
                          <td key={c.slug} className="px-5 py-3">
                            <CriteriaValueDisplay
                              value={cv}
                              size={18}
                              showLabel={c.value_type === 'color'}
                            />
                          </td>
                        );
                      })}
                      <td className="px-5 py-3 text-right text-ink-700">{v.stock_qty}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </div>

        <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
          <section className="rounded-2xl border border-cream-200 bg-cream-50 p-6">
            <h3 className="font-display text-xl mb-3">Cover</h3>
            <div className="aspect-[5/4] rounded-xl overflow-hidden mb-3 bg-cream-100">
              {coverUrl ? (
                <img
                  src={resolveImageUrl(coverUrl)}
                  alt={detail.group.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <ProductImage image={img} className="h-full w-full" size={240} />
              )}
            </div>
            <p className="text-xs text-ink-500">
              {coverUrl
                ? 'First image of the first variant.'
                : 'Placeholder — upload images on a variant to set this cover.'}
            </p>
          </section>

          <section className="rounded-2xl border border-cream-200 bg-cream-50 p-6">
            <h3 className="font-display text-xl mb-4">At a glance</h3>
            <dl className="text-sm divide-y divide-cream-200">
              <Stat label="Total variants" value={detail.variants.length} />
              <Stat label="In stock units" value={totalStock} />
              <Stat label="Low stock variants" value={lowStock} tone={lowStock ? 'warn' : undefined} />
              <Stat
                label="Out of stock"
                value={outOfStock}
                tone={outOfStock ? 'warn' : undefined}
              />
            </dl>
          </section>

          <section className="rounded-2xl border border-red-200 bg-red-50/30 p-6">
            <h3 className="font-display text-xl mb-1 text-red-700">Danger zone</h3>
            <p className="text-sm text-ink-600 mb-3 text-pretty">
              Deleting this group also deletes every variant and criterion assignment.
            </p>
            <Button
              variant="danger-outline"
              onClick={() => setConfirmDelete(true)}
              disabled={deleteMut.isLoading}
            >
              <Icon name="trash" size={14} /> Delete product group
            </Button>
          </section>
        </div>
      </form>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete product group?"
        body={`“${detail.group.name}” and all ${detail.variants.length} variants will be permanently deleted.`}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
      />
    </>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string | number;
  tone?: 'warn';
}) {
  return (
    <div className="flex items-center justify-between py-2">
      <dt className="text-ink-600">{label}</dt>
      <dd
        className={cn(
          'font-medium',
          tone === 'warn' ? 'text-amber-700' : 'text-ink-900',
        )}
      >
        {value}
      </dd>
    </div>
  );
}
