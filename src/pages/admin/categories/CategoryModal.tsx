import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  useCreateCategoryMutation,
  useDeleteCategoryImageMutation,
  useUpdateCategoryMutation,
  useUploadCategoryImageMutation,
} from '@/store/api/categoriesApi';
import {
  useGetCategoryTranslationsQuery,
  useUpsertCategoryTranslationMutation,
  useDeleteCategoryTranslationMutation,
} from '@/store/api/translationsApi';
import { TranslationSection } from '@/components/admin/TranslationSection';
import { categoryFormSchema, type CategoryFormValues } from '@/api/schemas';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { FormField } from '@/components/form/FormField';
import { resolveImageUrl } from '@/utils/imageUrl';
import { slugify } from '@/utils/slug';
import type { CategoryTreeNode } from '@/types/category';

export interface CategoryEditTarget {
  id: string | null;
  name: string;
  slug: string;
  parentId: string | null;
  sortOrder: number;
  imageUrl: string | null;
}

const ACCEPTED_MIME = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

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

function findById(nodes: CategoryTreeNode[], id: string): CategoryTreeNode | undefined {
  for (const n of nodes) {
    if (n.id === id) return n;
    const inner = findById(n.children, id);
    if (inner) return inner;
  }
  return undefined;
}

export function CategoryModal({ open, target, categories, onClose }: CategoryModalProps) {
  const [createCategory, createMut] = useCreateCategoryMutation();
  const [updateCategory, updateMut] = useUpdateCategoryMutation();
  const [uploadImage, uploadMut] = useUploadCategoryImageMutation();
  const [deleteImage, deleteImageMut] = useDeleteCategoryImageMutation();
  const translationsQ = useGetCategoryTranslationsQuery(target?.id ?? '', { skip: !target?.id });
  const [upsertTranslation, upsertTranslationMut] = useUpsertCategoryTranslationMutation();
  const [deleteTranslation, deleteTranslationMut] = useDeleteCategoryTranslationMutation();
  const toast = useToast();
  const [slugTouched, setSlugTouched] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
  // Live image URL, so the preview refreshes after upload/delete without remounting.
  const liveImageUrl = target?.id
    ? findById(categories, target.id)?.imageUrl ?? null
    : target?.imageUrl ?? null;

  // Auto-generate slug from name unless user has touched it
  const nameValue = form.watch('name');
  useEffect(() => {
    if (!slugTouched && nameValue) {
      form.setValue('slug', slugify(nameValue), { shouldValidate: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nameValue, slugTouched]);

  async function handleImageFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow re-picking the same file
    if (!file || !target?.id) return;
    if (!ACCEPTED_MIME.includes(file.type)) {
      toast('Unsupported file type — use PNG, JPG, or WebP.', 'err');
      return;
    }
    if (file.size > MAX_BYTES) {
      toast('Image is over 5 MB.', 'err');
      return;
    }
    try {
      await uploadImage({ id: target.id, file }).unwrap();
      toast('Image updated.', 'ok');
    } catch {
      toast('Couldn’t upload image — try again.', 'err');
    }
  }

  async function handleImageClear() {
    if (!target?.id) return;
    try {
      await deleteImage(target.id).unwrap();
      toast('Image removed.', 'ok');
    } catch {
      toast('Couldn’t remove image — try again.', 'err');
    }
  }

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
            loading={submitting}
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
            className="w-full h-10 pl-3 pr-9 rounded-lg border border-ink-900/12 bg-cream-50/60 text-ink-650 text-sm transition focus:bg-cream-50 focus:border-ink-900/40 focus:ring-2 focus:ring-ink-900/5"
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
        {editing && (
          <div className="pt-2 border-t border-cream-200">
            <div className="text-sm font-medium text-ink-800 mb-3">Translations</div>
            <TranslationSection
              translations={translationsQ.data ?? []}
              fields="name-only"
              onUpsert={async (locale, name) => {
                await upsertTranslation({ categoryId: target!.id!, locale, data: { name } }).unwrap();
                toast('Translation saved.', 'ok');
              }}
              onDelete={async (locale) => {
                await deleteTranslation({ categoryId: target!.id!, locale }).unwrap();
                toast('Translation removed.', 'ok');
              }}
              isUpsertLoading={upsertTranslationMut.isLoading}
              isDeleteLoading={deleteTranslationMut.isLoading}
            />
          </div>
        )}
        <FormField
          label="Image"
          hint={
            editing
              ? 'Optional cover image (PNG, JPG, or WebP — up to 5 MB).'
              : 'Save the category first, then come back to upload an image.'
          }
        >
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-lg overflow-hidden bg-cream-100 grid place-items-center text-ink-400 shrink-0">
              {liveImageUrl ? (
                <img
                  src={resolveImageUrl(liveImageUrl)}
                  alt={target?.name || 'Category image'}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Icon name="layers" size={20} />
              )}
            </div>
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPTED_MIME.join(',')}
                onChange={handleImageFile}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={!editing || deleteImageMut.isLoading}
                loading={uploadMut.isLoading}
              >
                {liveImageUrl ? 'Replace' : 'Upload'}
              </Button>
              {liveImageUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleImageClear}
                  disabled={uploadMut.isLoading}
                  loading={deleteImageMut.isLoading}
                >
                  Remove
                </Button>
              )}
            </div>
          </div>
        </FormField>
        {/* Submit happens via the footer Save button. The hidden <button> here ensures Enter submits. */}
        <button type="submit" className="hidden" />
      </form>
    </Modal>
  );
}
