import { useEffect, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  useCreateCriteriaMutation,
  useUpdateCriteriaMutation,
} from '@/store/api/criteriaApi';
import {
  useGetCriteriaTranslationsQuery,
  useUpsertCriteriaTranslationMutation,
  useDeleteCriteriaTranslationMutation,
} from '@/store/api/translationsApi';
import { TranslationSection } from '@/components/admin/TranslationSection';
import { criterionFormSchema, type CriterionFormValues } from '@/api/schemas';
import { Button } from '@/components/ui/Button';
import { ColorPicker } from '@/components/ui/ColorPicker';
import { Icon } from '@/components/ui/Icon';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Toggle } from '@/components/ui/Toggle';
import { useToast } from '@/components/ui/Toast';
import { FormField } from '@/components/form/FormField';
import { slugify } from '@/utils/slug';
import { cn } from '@/utils/classNames';
import type { CriteriaDefinition, ValueType } from '@/types/criteria';

const TYPE_OPTIONS: { value: ValueType; label: string; description: string }[] = [
  { value: 'color', label: 'Colour', description: 'Hex swatches' },
  { value: 'string', label: 'Text', description: 'Sizes, materials, etc.' },
  { value: 'number', label: 'Number', description: 'Capacity, weight…' },
  { value: 'boolean', label: 'Yes / No', description: 'Dishwasher safe?' },
];

export interface CriterionModalProps {
  open: boolean;
  target: CriteriaDefinition | null;
  /** True when the criterion is referenced by at least one product group. */
  inUse?: boolean;
  onClose: () => void;
}

interface InternalForm extends CriterionFormValues {
  numberPresetsRaw?: string;
}

export function CriterionModal({ open, target, inUse, onClose }: CriterionModalProps) {
  const [createCriteria, createMut] = useCreateCriteriaMutation();
  const [updateCriteria, updateMut] = useUpdateCriteriaMutation();
  const translationsQ = useGetCriteriaTranslationsQuery(target?.id ?? '', { skip: !target?.id });
  const [upsertTranslation, upsertTranslationMut] = useUpsertCriteriaTranslationMutation();
  const [deleteTranslation, deleteTranslationMut] = useDeleteCriteriaTranslationMutation();
  const toast = useToast();
  const [slugTouched, setSlugTouched] = useState(false);

  const form = useForm<InternalForm>({
    resolver: zodResolver(criterionFormSchema),
    defaultValues: defaults(target),
  });

  const colorRows = useFieldArray({ control: form.control, name: 'colorValues' });
  const stringOpts = useFieldArray({ control: form.control, name: 'stringOptions' as never });

  useEffect(() => {
    if (open) {
      form.reset(defaults(target));
      setSlugTouched(!!target);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, target?.id]);

  const editing = !!target;
  const submitting = createMut.isLoading || updateMut.isLoading;
  const valueType = form.watch('valueType');

  // Auto-generate slug from name unless touched
  const nameValue = form.watch('name');
  useEffect(() => {
    if (!slugTouched && nameValue) form.setValue('slug', slugify(nameValue));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nameValue, slugTouched]);

  async function onSubmit(values: InternalForm) {
    const valueConfig = buildValueConfig(values);
    try {
      if (editing && target) {
        await updateCriteria({
          id: target.id,
          data: {
            name: values.name,
            slug: values.slug,
            // Type changes blocked when in use; Zod doesn't enforce that, we do here.
            valueType: inUse ? target.value_type : values.valueType,
            valueConfig,
            sortOrder: values.sortOrder,
          },
        }).unwrap();
        toast('Criterion saved.', 'ok');
      } else {
        await createCriteria({
          name: values.name,
          slug: values.slug,
          valueType: values.valueType,
          valueConfig,
          sortOrder: values.sortOrder,
        }).unwrap();
        toast('Criterion created.', 'ok');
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
      title={editing ? 'Edit criterion' : 'New criterion'}
      width="max-w-2xl"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button variant="accent" onClick={form.handleSubmit(onSubmit)} disabled={submitting}>
            {submitting ? 'Saving…' : 'Save criterion'}
          </Button>
        </>
      }
    >
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-5">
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
        </div>

        <FormField
          label="Type"
          required
          hint={inUse ? 'Locked because variants reference this criterion.' : undefined}
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {TYPE_OPTIONS.map((opt) => {
              const selected = valueType === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  disabled={inUse && editing && target?.value_type !== opt.value}
                  onClick={() => form.setValue('valueType', opt.value, { shouldValidate: true })}
                  className={cn(
                    'rounded-lg border px-3 py-2 text-left transition disabled:opacity-40 disabled:cursor-not-allowed',
                    selected
                      ? 'border-ink-900 bg-ink-900 text-cream-50'
                      : 'border-cream-200 bg-cream-50 text-ink-800 hover:border-ink-900/40',
                  )}
                >
                  <div className="text-sm font-medium">{opt.label}</div>
                  <div className={cn('text-xs', selected ? 'text-cream-200' : 'text-ink-500')}>
                    {opt.description}
                  </div>
                </button>
              );
            })}
          </div>
        </FormField>

        {valueType === 'color' && (
          <FormField
            label="Colours"
            required
            error={
              (form.formState.errors as { colorValues?: { message?: string } }).colorValues
                ?.message
            }
          >
            <div className="flex flex-col gap-2">
              {colorRows.fields.map((field, i) => {
                const hex = form.watch(`colorValues.${i}.hex`) ?? '';
                return (
                  <div key={field.id} className="flex items-center gap-2">
                    <ColorPicker
                      value={hex}
                      onChange={(next) =>
                        form.setValue(`colorValues.${i}.hex`, next, { shouldDirty: true })
                      }
                      disabled={submitting}
                    />
                    <Input
                      placeholder="Label"
                      {...form.register(`colorValues.${i}.label`)}
                      className="flex-1"
                    />
                    <Input
                      placeholder="#a3b899"
                      {...form.register(`colorValues.${i}.hex`)}
                      className="w-32 font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => colorRows.remove(i)}
                      className="h-9 w-9 grid place-items-center rounded-lg hover:bg-red-50 text-red-600"
                      aria-label="Remove colour"
                    >
                      <Icon name="trash" size={14} />
                    </button>
                  </div>
                );
              })}
              <button
                type="button"
                onClick={() => colorRows.append({ hex: '#cccccc', label: '' })}
                className="h-10 rounded-lg border border-dashed border-cream-300 text-sm text-ink-600 hover:bg-cream-100"
              >
                + Add colour
              </button>
            </div>
          </FormField>
        )}

        {valueType === 'string' && (
          <>
            <FormField
              label="Allowed values"
              hint="Variants pick from this list. Add at least one or enable free-form."
              error={
                (form.formState.errors as { stringOptions?: { message?: string } }).stringOptions
                  ?.message
              }
            >
              <div className="flex flex-col gap-2">
                {stringOpts.fields.map((field, i) => (
                  <div key={field.id} className="flex items-center gap-2">
                    <Input
                      placeholder="e.g. Small"
                      {...form.register(`stringOptions.${i}` as `stringOptions.${number}`)}
                    />
                    <button
                      type="button"
                      onClick={() => stringOpts.remove(i)}
                      className="h-9 w-9 grid place-items-center rounded-lg hover:bg-red-50 text-red-600"
                      aria-label="Remove value"
                    >
                      <Icon name="trash" size={14} />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => stringOpts.append('' as never)}
                  className="h-10 rounded-lg border border-dashed border-cream-300 text-sm text-ink-600 hover:bg-cream-100"
                >
                  + Add value
                </button>
              </div>
            </FormField>
            <FormField label="Free-form input" hint="Allow arbitrary strings on variants">
              <Toggle
                checked={!!form.watch('stringAllowFreeform')}
                onChange={(v) => form.setValue('stringAllowFreeform', v)}
              />
            </FormField>
          </>
        )}

        {valueType === 'number' && (
          <>
            <FormField label="Unit" hint="Shown after the value (e.g. ml, g, mm)">
              <Input
                placeholder="ml"
                {...form.register('numberUnit')}
                value={form.watch('numberUnit') ?? ''}
                onChange={(e) => form.setValue('numberUnit', e.target.value)}
                className="w-32 font-mono"
              />
            </FormField>
            <FormField label="Presets" hint="Comma-separated, optional. e.g. 150, 240, 330">
              <Input
                placeholder="150, 240, 330"
                {...form.register('numberPresetsRaw' as never)}
                onChange={(e) => {
                  const raw = e.target.value;
                  form.setValue('numberPresetsRaw' as never, raw as never);
                  const presets = raw
                    .split(',')
                    .map((s) => parseFloat(s.trim()))
                    .filter((n) => !Number.isNaN(n));
                  form.setValue('numberPresets', presets);
                }}
              />
            </FormField>
            <div className="grid grid-cols-3 gap-3">
              <FormField label="Min">
                <Input
                  type="number"
                  step="any"
                  {...form.register('numberMin', {
                    setValueAs: (v) => (v === '' ? undefined : Number(v)),
                  })}
                />
              </FormField>
              <FormField label="Max">
                <Input
                  type="number"
                  step="any"
                  {...form.register('numberMax', {
                    setValueAs: (v) => (v === '' ? undefined : Number(v)),
                  })}
                />
              </FormField>
              <FormField label="Step">
                <Input
                  type="number"
                  step="any"
                  {...form.register('numberStep', {
                    setValueAs: (v) => (v === '' ? undefined : Number(v)),
                  })}
                />
              </FormField>
            </div>
          </>
        )}

        {valueType === 'boolean' && (
          <div className="rounded-lg bg-cream-100 p-4 text-sm text-ink-600">
            <div className="font-medium text-ink-800 mb-1">Yes / No criterion</div>
            Each variant gets a yes-or-no toggle. No further configuration needed.
          </div>
        )}

        {editing && (
          <div className="pt-2 border-t border-cream-200">
            <div className="text-sm font-medium text-ink-800 mb-3">Translations</div>
            <TranslationSection
              translations={translationsQ.data ?? []}
              fields="name-only"
              onUpsert={async (locale, name) => {
                await upsertTranslation({ criteriaId: target!.id, locale, data: { name } }).unwrap();
                toast('Translation saved.', 'ok');
              }}
              onDelete={async (locale) => {
                await deleteTranslation({ criteriaId: target!.id, locale }).unwrap();
                toast('Translation removed.', 'ok');
              }}
              isUpsertLoading={upsertTranslationMut.isLoading}
              isDeleteLoading={deleteTranslationMut.isLoading}
            />
          </div>
        )}
        <button type="submit" className="hidden" />
      </form>
    </Modal>
  );
}

function defaults(target: CriteriaDefinition | null): InternalForm {
  if (!target) {
    return {
      name: '',
      slug: '',
      valueType: 'string',
      sortOrder: 0,
      colorValues: [],
      stringOptions: [],
      stringAllowFreeform: false,
      numberPresets: [],
      numberPresetsRaw: '',
    };
  }
  const cfg = target.value_config ?? {};
  const colorValues =
    target.value_type === 'color' && Array.isArray((cfg as { values?: unknown[] }).values)
      ? ((cfg as { values: { hex: string; label: string }[] }).values ?? []).filter(
          (v) => typeof v.hex === 'string' && typeof v.label === 'string',
        )
      : [];
  const optsRaw =
    target.value_type === 'string'
      ? Array.isArray((cfg as { options?: unknown[] }).options)
        ? ((cfg as { options: unknown[] }).options as unknown[])
        : Array.isArray((cfg as { values?: unknown[] }).values)
          ? ((cfg as { values: unknown[] }).values as unknown[])
          : []
      : [];
  const stringOptions = optsRaw.filter((v): v is string => typeof v === 'string');
  const numberPresets =
    target.value_type === 'number' && Array.isArray((cfg as { presets?: unknown[] }).presets)
      ? ((cfg as { presets: unknown[] }).presets as unknown[]).filter(
          (v): v is number => typeof v === 'number',
        )
      : [];
  return {
    name: target.name,
    slug: target.slug,
    valueType: target.value_type,
    sortOrder: target.sort_order,
    colorValues,
    stringOptions,
    stringAllowFreeform:
      target.value_type === 'string' && (cfg as { allowFreeform?: boolean }).allowFreeform === true,
    numberUnit:
      target.value_type === 'number' && typeof (cfg as { unit?: unknown }).unit === 'string'
        ? ((cfg as { unit: string }).unit as string)
        : undefined,
    numberPresets,
    numberPresetsRaw: numberPresets.join(', '),
    numberMin:
      target.value_type === 'number' && typeof (cfg as { min?: unknown }).min === 'number'
        ? ((cfg as { min: number }).min as number)
        : undefined,
    numberMax:
      target.value_type === 'number' && typeof (cfg as { max?: unknown }).max === 'number'
        ? ((cfg as { max: number }).max as number)
        : undefined,
    numberStep:
      target.value_type === 'number' && typeof (cfg as { step?: unknown }).step === 'number'
        ? ((cfg as { step: number }).step as number)
        : undefined,
  };
}

function buildValueConfig(values: InternalForm): Record<string, unknown> {
  switch (values.valueType) {
    case 'color':
      return { values: values.colorValues ?? [], format: 'hex' };
    case 'string':
      return {
        options: values.stringOptions ?? [],
        allowFreeform: !!values.stringAllowFreeform,
      };
    case 'number':
      return {
        unit: values.numberUnit ?? '',
        presets: values.numberPresets ?? [],
        ...(values.numberMin !== undefined ? { min: values.numberMin } : {}),
        ...(values.numberMax !== undefined ? { max: values.numberMax } : {}),
        ...(values.numberStep !== undefined ? { step: values.numberStep } : {}),
      };
    case 'boolean':
      return {};
  }
}
