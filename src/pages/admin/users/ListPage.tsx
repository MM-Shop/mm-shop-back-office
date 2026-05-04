import { useState } from 'react';
import {
  useDeleteAdminUserMutation,
  useGetAdminUsersQuery,
} from '@/store/api/adminUsersApi';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ErrorBlock } from '@/components/ui/ErrorBlock';
import { Icon } from '@/components/ui/Icon';
import { KebabMenu } from '@/components/ui/KebabMenu';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable } from '@/components/table/DataTable';
import { relativeDate } from '@/utils/relativeDate';
import type { AdminUser } from '@/types/adminUser';
import { AdminUserModal } from './AdminUserModal';

export default function AdminUsersListPage() {
  const { data, isLoading, error, refetch } = useGetAdminUsersQuery();
  const [deleteUser] = useDeleteAdminUserMutation();
  const toast = useToast();

  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [creating, setCreating] = useState(false);
  const [confirm, setConfirm] = useState<AdminUser | null>(null);

  async function handleDelete() {
    if (!confirm) return;
    try {
      await deleteUser(confirm.id).unwrap();
      toast(`User “${confirm.username}” deleted.`, 'ok');
    } catch {
      toast('Couldn’t delete — try again.', 'err');
    }
  }

  return (
    <>
      <PageHeader
        breadcrumb={[{ label: 'Admin', to: '/admin' }, { label: 'Admin users' }]}
        title="Admin users"
        subtitle="People who can sign into this back office."
        actions={
          <Button variant="accent" size="md" onClick={() => setCreating(true)}>
            <Icon name="plus" size={16} /> New admin user
          </Button>
        }
      />

      {error ? (
        <ErrorBlock onRetry={() => void refetch()} />
      ) : isLoading ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : (
        <DataTable
          rows={data ?? []}
          rowKey={(u) => u.id}
          empty="No admin users yet."
          columns={[
            {
              header: 'Name',
              cell: (u) => (
                <div className="min-w-0">
                  <div className="font-medium text-ink-900 truncate">{u.displayName}</div>
                  <div className="text-xs text-ink-500 font-mono truncate">@{u.username}</div>
                </div>
              ),
            },
            {
              header: 'Status',
              className: 'w-32',
              cell: (u) => (
                <Badge tone={u.isActive ? 'ok' : 'neutral'}>
                  {u.isActive ? 'Active' : 'Disabled'}
                </Badge>
              ),
            },
            {
              header: 'Updated',
              className: 'w-32',
              cell: (u) => (
                <span className="text-xs text-ink-500">{relativeDate(u.updatedAt)}</span>
              ),
            },
            {
              header: '',
              className: 'w-16 text-right',
              cell: (u) => (
                <KebabMenu
                  items={[
                    {
                      label: 'Edit',
                      icon: <Icon name="edit" size={14} />,
                      onClick: () => setEditing(u),
                    },
                    {
                      label: 'Delete',
                      icon: <Icon name="trash" size={14} />,
                      destructive: true,
                      onClick: () => setConfirm(u),
                    },
                  ]}
                />
              ),
            },
          ]}
        />
      )}

      <AdminUserModal open={creating} target={null} onClose={() => setCreating(false)} />
      <AdminUserModal
        open={!!editing}
        target={editing}
        onClose={() => setEditing(null)}
      />

      <ConfirmDialog
        open={!!confirm}
        title="Delete admin user?"
        body={
          confirm
            ? `“${confirm.displayName}” will lose access to this admin panel.`
            : ''
        }
        onClose={() => setConfirm(null)}
        onConfirm={handleDelete}
      />
    </>
  );
}
