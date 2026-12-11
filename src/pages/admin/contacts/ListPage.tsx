import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { contactsFormSchema, type ContactsFormValues } from '@/api/schemas';
import {
  useGetContactsQuery,
  useUpdateContactMutation,
} from '@/store/api/contactsApi';
import { Button } from '@/components/ui/Button';
import { ErrorBlock } from '@/components/ui/ErrorBlock';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { Toggle } from '@/components/ui/Toggle';
import { useToast } from '@/components/ui/Toast';
import { FormField } from '@/components/form/FormField';
import { PageHeader } from '@/components/layout/PageHeader';
import { useDirtyGuard } from '@/hooks/useDirtyGuard';
import { CONTACT_KINDS, type Contact, type ContactKind } from '@/types/contact';

interface KindMeta {
  label: string;
  icon: IconName;
  hint: string;
  placeholder: string;
  inputMode?: 'tel' | 'email';
}

const KIND_META: Record<ContactKind, KindMeta> = {
  phone: {
    label: 'Phone',
    icon: 'phone',
    hint: 'Dialled as-is',
    placeholder: '+374 77 55 37 99',
    inputMode: 'tel',
  },
  email: {
    label: 'Email',
    icon: 'mail',
    hint: 'Opens the mail app',
    placeholder: 'hello@example.com',
    inputMode: 'email',
  },
  instagram: {
    label: 'Instagram',
    icon: 'instagram',
    hint: 'Handle, not a URL',
    placeholder: '@nukarmenia',
  },
  facebook: {
    label: 'Facebook',
    icon: 'facebook',
    hint: 'Page name, not a URL',
    placeholder: '@nukarmenia',
  },
};

const EMPTY_ROW = { value: '', isVisible: false };

function toFormValues(contacts: Contact[] | undefined): ContactsFormValues {
  const byKind = new Map(contacts?.map((c) => [c.kind, c]));
  return CONTACT_KINDS.reduce((acc, kind) => {
    const row = byKind.get(kind);
    acc[kind] = row ? { value: row.value, isVisible: row.isVisible } : { ...EMPTY_ROW };
    return acc;
  }, {} as ContactsFormValues);
}

export default function ContactsPage() {
  const { data, isLoading, error, refetch } = useGetContactsQuery();
  const [updateContact, { isLoading: isSaving }] = useUpdateContactMutation();
  const toast = useToast();

  const form = useForm<ContactsFormValues>({
    resolver: zodResolver(contactsFormSchema),
    defaultValues: toFormValues(undefined),
  });

  // The form mounts before the query resolves, so seed it once data lands.
  useEffect(() => {
    if (data) form.reset(toFormValues(data));
  }, [data, form]);

  useDirtyGuard(form.formState.isDirty);

  const onSubmit = form.handleSubmit(async (values) => {
    // Only send the rows the user actually touched.
    const changed = CONTACT_KINDS.filter((kind) => {
      const before = data?.find((c) => c.kind === kind);
      if (!before) return false;
      return (
        before.value !== values[kind].value.trim() ||
        before.isVisible !== values[kind].isVisible
      );
    });

    if (changed.length === 0) {
      toast('Nothing to save.', 'ok');
      return;
    }

    try {
      for (const kind of changed) {
        await updateContact({
          kind,
          data: { value: values[kind].value.trim(), isVisible: values[kind].isVisible },
        }).unwrap();
      }
      toast(
        changed.length === 1
          ? `${KIND_META[changed[0]].label} updated.`
          : `${changed.length} contacts updated.`,
        'ok',
      );
      form.reset(values, { keepValues: true });
    } catch {
      toast('Couldn’t save — try again.', 'err');
    }
  });

  return (
    <>
      <PageHeader
        breadcrumb={[{ label: 'Admin', to: '/admin' }, { label: 'Contacts' }]}
        title="Contacts"
        subtitle="The contact details shown in the storefront footer. Switch an item off to hide it from the site without losing the value."
      />

      {error ? (
        <ErrorBlock onRetry={() => void refetch()} />
      ) : isLoading ? (
        <Skeleton className="h-96 rounded-2xl" />
      ) : (
        <form onSubmit={onSubmit} className="max-w-2xl">
          <div className="rounded-2xl border border-cream-200 bg-cream-50 divide-y divide-cream-200">
            {CONTACT_KINDS.map((kind) => {
              const meta = KIND_META[kind];
              return (
                <div key={kind} className="px-4 py-3 flex items-start gap-3">
                  <span
                    className="mt-[26px] h-10 w-10 shrink-0 grid place-items-center rounded-xl bg-cream-100 text-ink-700"
                    aria-hidden="true"
                  >
                    <Icon name={meta.icon} size={18} />
                  </span>
                  <div className="flex-1 min-w-0">
                    <FormField
                      label={meta.label}
                      hint={meta.hint}
                      htmlFor={`contact-${kind}`}
                      error={form.formState.errors[kind]?.value?.message}
                    >
                      <Input
                        id={`contact-${kind}`}
                        placeholder={meta.placeholder}
                        inputMode={meta.inputMode}
                        error={!!form.formState.errors[kind]?.value}
                        {...form.register(`${kind}.value`)}
                      />
                    </FormField>
                  </div>
                  <div className="flex flex-col items-center gap-1.5 pt-7 shrink-0 w-16">
                    <Controller
                      control={form.control}
                      name={`${kind}.isVisible`}
                      render={({ field }) => (
                        <>
                          <Toggle
                            checked={field.value}
                            onChange={field.onChange}
                            ariaLabel={`Show ${meta.label} on the site`}
                          />
                          <span className="text-[11px] text-ink-500">
                            {field.value ? 'Shown' : 'Hidden'}
                          </span>
                        </>
                      )}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex items-center gap-3">
            <Button type="submit" variant="accent" size="md" loading={isSaving}>
              {isSaving ? 'Saving…' : 'Save changes'}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="md"
              disabled={isSaving || !form.formState.isDirty}
              onClick={() => form.reset(toFormValues(data))}
            >
              Reset
            </Button>
          </div>
        </form>
      )}
    </>
  );
}
