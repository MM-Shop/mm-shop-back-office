import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  useCreateProductGroupMutation,
} from '@/store/api/productGroupsApi';
import { useGetCategoriesQuery } from '@/store/api/categoriesApi';
import { useGetCriteriaQuery } from '@/store/api/criteriaApi';
import { productGroupFormSchema, type ProductGroupFormValues } from '@/api/schemas';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Textarea } from '@/components/ui/Textarea';
import { Toggle } from '@/components/ui/Toggle';
import { useToast } from '@/components/ui/Toast';
import { FormField } from '@/components/form/FormField';
import { slugify } from '@/utils/slug';
import { cn } from '@/utils/classNames';
import type { CategoryTreeNode } from '@/types/category';

function flatten(nodes: CategoryTreeNode[], depth = 0): { id: string; label: string }[] {
  const out: { id: string; label: string }[] = [];
  for (const n of nodes) {
    out.push({ id: n.id, label: `${'— '.repeat(depth)}${n.name}` });
    out.push(...flatten(n.children, depth + 1));
  }
  return out;
}

export interface GroupCreateModalProps {
  open: boolean;
  onClose: () => void;
}

export function GroupCreateModal({ open, onClose }: GroupCreateModalProps) {
  const cats = useGetCategoriesQuery();
  const crits = useGetCriteriaQuery();
  const [createGroup, createMut] = useCreateProductGroupMutation();
  const toast = useToast();
  const navigate = useNavigate();
  const [slugTouched, setSlugTouched] = useState(false);
  const [codeError, setCodeError] = useState<string | null>(null);

  const flatCats = cats.data ? flatten(cats.data) : [];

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

  useEffect(() => {
    if (open) {
      form.reset({
        name: '',
        slug: '',
        code: '',
        categoryId: flatCats[0]?.id ?? '',
        description: null,
        showOnHome: false,
        isActive: true,
        criteriaIds: [],
      });
      setSlugTouched(false);
      setCodeError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, cats.data]);

  const nameValue = form.watch('name');
  useEffect(() => {
    if (!slugTouched && nameValue) form.setValue('slug', slugify(nameValue));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nameValue, slugTouched]);

  const submitting = createMut.isLoading;
  const selectedCriteria = form.watch('criteriaIds') ?? [];

  function toggleCriterion(id: string) {
    const next = selectedCriteria.includes(id)
      ? selectedCriteria.filter((c) => c !== id)
      : [...selectedCriteria, id];
    form.setValue('criteriaIds', next);
  }

  async function onSubmit(values: ProductGroupFormValues) {
    setCodeError(null);
    try {
      const created = await createGroup({
        categoryId: values.categoryId,
        name: values.name,
        slug: values.slug,
        code: values.code,
        description: values.description ?? null,
        showOnHome: values.showOnHome,
        isActive: values.isActive,
        criteriaIds: values.criteriaIds ?? [],
      }).unwrap();
      toast('Product group created.', 'ok');
      onClose();
      navigate(`/admin/product-groups/${created.id}`);
    } catch (err: unknown) {
      const e = err as { status?: number; data?: { details?: string } };
      if (e.status === 409 && e.data?.details === 'product_groups_code_key') {
        setCodeError('A product with this code already exists.');
      } else if (e.status === 409) {
        toast('Slug or code already in use.', 'err');
      } else {
        toast('Couldn’t create — try again.', 'err');
      }
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New product"
      width="max-w-2xl"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button variant="accent" onClick={form.handleSubmit(onSubmit)} disabled={submitting}>
            {submitting ? 'Creating…' : 'Create Product'}
          </Button>
        </>
      }
    >
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Name" required error={form.formState.errors.name?.message}>
            <Input autoFocus {...form.register('name')} />
          </FormField>
          <FormField label="Slug" required error={form.formState.errors.slug?.message}>
            <Input
              {...form.register('slug', { onChange: () => setSlugTouched(true) })}
              className="font-mono"
            />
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
            <option value="">— Pick a category —</option>
            {flatCats.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Description">
          <Textarea
            rows={3}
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
        <FormField label="Variant axes" hint="Pick the criteria this group's variants will vary across">
          {crits.isLoading ? (
            <div className="text-sm text-ink-500">Loading criteria…</div>
          ) : !crits.data || crits.data.length === 0 ? (
            <div className="text-sm text-ink-500">
              No criteria defined yet. Create one in the Criteria page first.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {crits.data.map((c) => {
                const checked = selectedCriteria.includes(c.id);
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
        </FormField>
        <button type="submit" className="hidden" />
      </form>
    </Modal>
  );
}
