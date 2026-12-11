import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ADMIN_SUPPORTED_LOCALES,
  LOCALE_LABELS,
  categoryTranslationFormSchema,
  productGroupTranslationFormSchema,
  type CategoryTranslationFormValues,
  type ProductGroupTranslationFormValues,
} from '@/api/schemas';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { FormField } from '@/components/form/FormField';

interface Translation {
  locale: string;
  name: string;
  description?: string | null;
}

interface TranslationSectionProps {
  translations: Translation[];
  fields: 'name-only' | 'name-and-description';
  onUpsert: (locale: string, name: string, description?: string | null) => Promise<void>;
  onDelete: (locale: string) => Promise<void>;
  isUpsertLoading: boolean;
  isDeleteLoading: boolean;
}

export function TranslationSection({
  translations,
  fields,
  onUpsert,
  onDelete,
  isUpsertLoading,
  isDeleteLoading,
}: TranslationSectionProps) {
  return (
    <div className="flex flex-col gap-3">
      {ADMIN_SUPPORTED_LOCALES.map((locale) => {
        const existing = translations.find((t) => t.locale === locale) ?? null;
        return (
          <LocaleCard
            key={locale}
            locale={locale}
            label={LOCALE_LABELS[locale]}
            existing={existing}
            fields={fields}
            onUpsert={onUpsert}
            onDelete={onDelete}
            isUpsertLoading={isUpsertLoading}
            isDeleteLoading={isDeleteLoading}
          />
        );
      })}
    </div>
  );
}

interface LocaleCardProps {
  locale: string;
  label: string;
  existing: Translation | null;
  fields: 'name-only' | 'name-and-description';
  onUpsert: (locale: string, name: string, description?: string | null) => Promise<void>;
  onDelete: (locale: string) => Promise<void>;
  isUpsertLoading: boolean;
  isDeleteLoading: boolean;
}

function LocaleCard({
  locale,
  label,
  existing,
  fields,
  onUpsert,
  onDelete,
  isUpsertLoading,
  isDeleteLoading,
}: LocaleCardProps) {
  const [editing, setEditing] = useState(false);
  const [removing, setRemoving] = useState(false);

  async function handleRemove() {
    setRemoving(true);
    try {
      await onDelete(locale);
    } finally {
      setRemoving(false);
    }
  }

  if (!editing) {
    return (
      <div className="flex items-start justify-between gap-3 rounded-xl border border-cream-200 bg-white px-4 py-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-500">{label}</span>
            {!existing && (
              <span className="text-xs text-ink-400 italic">Not translated</span>
            )}
          </div>
          {existing && (
            <div className="text-sm text-ink-650 font-medium truncate">{existing.name}</div>
          )}
          {existing?.description && (
            <div className="text-xs text-ink-500 mt-0.5 line-clamp-2">{existing.description}</div>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setEditing(true)}
          >
            {existing ? 'Edit' : 'Add'}
          </Button>
          {existing && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => void handleRemove()}
              disabled={isDeleteLoading}
              loading={removing}
            >
              Remove
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <EditCard
      locale={locale}
      label={label}
      existing={existing}
      fields={fields}
      onUpsert={onUpsert}
      onCancel={() => setEditing(false)}
      isLoading={isUpsertLoading}
      afterSave={() => setEditing(false)}
    />
  );
}

interface EditCardProps {
  locale: string;
  label: string;
  existing: Translation | null;
  fields: 'name-only' | 'name-and-description';
  onUpsert: (locale: string, name: string, description?: string | null) => Promise<void>;
  onCancel: () => void;
  isLoading: boolean;
  afterSave: () => void;
}

function EditCard({
  locale,
  label,
  existing,
  fields,
  onUpsert,
  onCancel,
  isLoading,
  afterSave,
}: EditCardProps) {
  const nameOnlyForm = useForm<CategoryTranslationFormValues>({
    resolver: zodResolver(categoryTranslationFormSchema),
    defaultValues: { name: existing?.name ?? '' },
  });

  const fullForm = useForm<ProductGroupTranslationFormValues>({
    resolver: zodResolver(productGroupTranslationFormSchema),
    defaultValues: {
      name: existing?.name ?? '',
      description: existing?.description ?? null,
    },
  });

  async function handleNameOnly(values: CategoryTranslationFormValues) {
    await onUpsert(locale, values.name);
    afterSave();
  }

  async function handleFull(values: ProductGroupTranslationFormValues) {
    await onUpsert(locale, values.name, values.description ?? null);
    afterSave();
  }

  return (
    <div className="rounded-xl border border-ink-900/20 bg-cream-50 px-4 py-3">
      <div className="text-xs font-semibold uppercase tracking-wider text-ink-500 mb-3">{label}</div>
      {fields === 'name-only' ? (
        <div className="flex flex-col gap-3">
          <FormField label="Name" required error={nameOnlyForm.formState.errors.name?.message}>
            <Input autoFocus {...nameOnlyForm.register('name')} />
          </FormField>
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="ghost" size="sm" onClick={onCancel} disabled={isLoading}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="accent"
              size="sm"
              loading={isLoading}
              onClick={() => void nameOnlyForm.handleSubmit(handleNameOnly)()}
            >
              {isLoading ? 'Saving…' : 'Save'}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <FormField label="Name" required error={fullForm.formState.errors.name?.message}>
            <Input autoFocus {...fullForm.register('name')} />
          </FormField>
          <FormField label="Description" error={fullForm.formState.errors.description?.message}>
            <Textarea
              rows={3}
              {...fullForm.register('description', {
                setValueAs: (v) => (v === '' ? null : v),
              })}
            />
          </FormField>
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="ghost" size="sm" onClick={onCancel} disabled={isLoading}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="accent"
              size="sm"
              loading={isLoading}
              onClick={() => void fullForm.handleSubmit(handleFull)()}
            >
              {isLoading ? 'Saving…' : 'Save'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
