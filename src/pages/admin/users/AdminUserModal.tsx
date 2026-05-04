import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  useCreateAdminUserMutation,
  useUpdateAdminUserMutation,
} from '@/store/api/adminUsersApi';
import { adminUserFormSchema, type AdminUserFormValues } from '@/api/schemas';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Toggle } from '@/components/ui/Toggle';
import { useToast } from '@/components/ui/Toast';
import { FormField } from '@/components/form/FormField';
import type { AdminUser } from '@/types/adminUser';

export interface AdminUserModalProps {
  open: boolean;
  target: AdminUser | null;
  onClose: () => void;
}

export function AdminUserModal({ open, target, onClose }: AdminUserModalProps) {
  const [createUser, createMut] = useCreateAdminUserMutation();
  const [updateUser, updateMut] = useUpdateAdminUserMutation();
  const toast = useToast();
  const editing = !!target;

  const form = useForm<AdminUserFormValues>({
    resolver: zodResolver(adminUserFormSchema),
    defaultValues: {
      username: target?.username ?? '',
      password: '',
      displayName: target?.displayName ?? '',
      isActive: target?.isActive ?? true,
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        username: target?.username ?? '',
        password: '',
        displayName: target?.displayName ?? '',
        isActive: target?.isActive ?? true,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, target?.id]);

  const submitting = createMut.isLoading || updateMut.isLoading;

  async function onSubmit(values: AdminUserFormValues) {
    try {
      if (editing && target) {
        const data: {
          username?: string;
          password?: string;
          displayName?: string;
          isActive?: boolean;
        } = {
          username: values.username,
          displayName: values.displayName,
          isActive: values.isActive,
        };
        if (values.password) data.password = values.password;
        await updateUser({ id: target.id, data }).unwrap();
        toast('Admin user saved.', 'ok');
      } else {
        if (!values.password) {
          form.setError('password', { message: 'Password required for new users' });
          return;
        }
        await createUser({
          username: values.username,
          password: values.password,
          displayName: values.displayName,
        }).unwrap();
        toast('Admin user created.', 'ok');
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
      title={editing ? 'Edit admin user' : 'New admin user'}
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
            {submitting ? 'Saving…' : 'Save'}
          </Button>
        </>
      }
    >
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <FormField
          label="Username"
          required
          error={form.formState.errors.username?.message}
        >
          <Input autoFocus autoComplete="username" {...form.register('username')} />
        </FormField>
        <FormField
          label="Display name"
          required
          error={form.formState.errors.displayName?.message}
        >
          <Input {...form.register('displayName')} />
        </FormField>
        <FormField
          label="Password"
          required={!editing}
          hint={editing ? 'Leave blank to keep current password' : undefined}
          error={form.formState.errors.password?.message}
        >
          <Input
            type="password"
            autoComplete={editing ? 'new-password' : 'new-password'}
            {...form.register('password')}
          />
        </FormField>
        {editing && (
          <FormField label="Active">
            <Toggle
              checked={!!form.watch('isActive')}
              onChange={(v) => form.setValue('isActive', v)}
              label="Active"
            />
          </FormField>
        )}
        <button type="submit" className="hidden" />
      </form>
    </Modal>
  );
}
