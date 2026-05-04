import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
} from '@/store/api/categoriesApi';
import { categoryFormSchema, type CategoryFormValues } from '@/api/schemas';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { FormField } from '@/components/form/FormField';
import { slugify } from '@/utils/slug';
import type { CategoryTreeNode } from '@/types/category';

export interface CategoryEditTarget {
  id: string | null;
  name: string;
  slug: string;
  parentId: string | null;
  sortOrder: number;
}

export interface CategoryModalProps {
  open: boolean;
  target: CategoryEditTarget | null;
  categories: CategoryTreeNode[];
  onClose: () => void;
}

function flatten(nodes: CategoryTreeNode[], depth = 0): { id: string; label: string }[] {
  const out: { id: string; label: string }[] = [];
  for (const n of nodes) {
    out.push({ id: n.id, label: `${'— '.repeat(depth)}${n.name}` });
    out.push(...flatten(n.children, depth + 1));
  }
  return out;
}

export function CategoryModal({ open, target, categories, onClose }: CategoryModalProps) {
  const [createCategory, createMut] = useCreateCategoryMutation();
  const [updateCategory, updateMut] = useUpdateCategoryMutation();
  const toast = useToast();
  const [slugTouched, setSlugTouched] = useState(false);

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: target?.name ?? '',
      slug: target?.slug ?? '',
      parentId: target?.parentId ?? null,
      sortOrder: target?.sortOrder ?? 0,
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        name: target?.name ?? '',
        slug: target?.slug ?? '',
        parentId: target?.parentId ?? null,
        sortOrder: target?.sortOrder ?? 0,
      });
      setSlugTouched(!!target?.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, target?.id]);

  const flat = flatten(categories).filter((c) => c.id !== target?.id);
  const editing = !!target?.id;
  const submitting = createMut.isLoading || updateMut.isLoading;

  // Auto-generate slug from name unless user has touched it
  const nameValue = form.watch('name');
  useEffect(() => {
    if (!slugTouched && nameValue) {
      form.setValue('slug', slugify(nameValue), { shouldValidate: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nameValue, slugTouched]);

  async function onSubmit(values: CategoryFormValues) {
    try {
      if (editing && target?.id) {
        await updateCategory({
          id: target.id,
          data: {
            name: values.name,
            slug: values.slug,
            parentId: values.parentId ?? null,
            sortOrder: values.sortOrder,
          },
        }).unwrap();
        toast('Category saved.', 'ok');
      } else {
        await createCategory({
          name: values.name,
          slug: values.slug,
          parentId: values.parentId ?? null,
          sortOrder: values.sortOrder,
        }).unwrap();
        toast('Category created.', 'ok');
      }
      onClose();
    } catch {
      toast('Couldn’t save — try again.', 'err');
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit category' : 'New category'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            variant="accent"
            onClick={form.handleSubmit(onSubmit)}
            disabled={submitting}
          >
            {submitting ? 'Saving…' : 'Save category'}
          </Button>
        </>
      }
    >
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <FormField label="Name" required error={form.formState.errors.name?.message}>
          <Input autoFocus {...form.register('name')} />
        </FormField>
        <FormField
          label="Slug"
          required
          hint="Used in URLs"
          error={form.formState.errors.slug?.message}
        >
          <Input
            {...form.register('slug', {
              onChange: () => setSlugTouched(true),
            })}
            className="font-mono"
          />
        </FormField>
        <FormField label="Parent">
          <select
            className="w-full h-10 pl-3 pr-9 rounded-lg border border-ink-900/12 bg-cream-50/60 text-ink-900 text-sm transition focus:bg-cream-50 focus:border-ink-900/40 focus:ring-2 focus:ring-ink-900/5"
            {...form.register('parentId', {
              setValueAs: (v) => (v === '' ? null : v),
            })}
          >
            <option value="">— None (top level) —</option>
            {flat.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Sort order" hint="Lower numbers appear first">
          <Input
            type="number"
            min={0}
            {...form.register('sortOrder', { valueAsNumber: true })}
            className="w-32"
          />
        </FormField>
        {/* Submit happens via the footer Save button. The hidden <button> here ensures Enter submits. */}
        <button type="submit" className="hidden" />
      </form>
    </Modal>
  );
}
