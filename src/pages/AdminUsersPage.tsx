import { useState } from 'react';
import { Button, Modal, Space, Table, Tag, Typography } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import {
  useAdminUsers,
  useCreateAdminUser,
  useUpdateAdminUser,
  useDeleteAdminUser,
} from '@/hooks/useAdminUsers';
import AdminUserFormModal from '@/components/adminUsers/AdminUserFormModal';
import type { AdminUser } from '@/types/adminUser';

export default function AdminUsersPage() {
  const { data: users = [], isLoading } = useAdminUsers();
  const createMutation = useCreateAdminUser();
  const updateMutation = useUpdateAdminUser();
  const deleteMutation = useDeleteAdminUser();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminUser | null>(null);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (record: AdminUser) => {
    setEditing(record);
    setModalOpen(true);
  };

  const handleSubmit = (values: Record<string, unknown>) => {
    const data = { ...values };
    if (editing && !data.password) {
      delete data.password;
    }

    if (editing) {
      updateMutation.mutate(
        { id: editing.id, data },
        { onSuccess: () => setModalOpen(false) },
      );
    } else {
      createMutation.mutate(data as never, { onSuccess: () => setModalOpen(false) });
    }
  };

  const handleDelete = (id: string) => {
    Modal.confirm({
      title: 'Delete user?',
      content: 'This action cannot be undone.',
      okText: 'Delete',
      okButtonProps: { danger: true },
      onOk: () => deleteMutation.mutateAsync(id),
    });
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <Typography.Title level={3} className="!mb-0">Admin Users</Typography.Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          Create
        </Button>
      </div>
      <Table
        dataSource={users}
        rowKey="id"
        loading={isLoading}
        columns={[
          { title: 'Username', dataIndex: 'username' },
          { title: 'Display Name', dataIndex: 'displayName' },
          {
            title: 'Active',
            dataIndex: 'isActive',
            width: 80,
            render: (v: boolean) => <Tag color={v ? 'green' : 'red'}>{v ? 'Yes' : 'No'}</Tag>,
          },
          {
            title: 'Created',
            dataIndex: 'createdAt',
            width: 180,
            render: (v: string) => dayjs(v).format('YYYY-MM-DD HH:mm'),
          },
          {
            title: 'Actions',
            width: 120,
            render: (_: unknown, record: AdminUser) => (
              <Space>
                <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(record)} />
                <Button
                  size="small"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => handleDelete(record.id)}
                />
              </Space>
            ),
          },
        ]}
      />
      <AdminUserFormModal
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        loading={createMutation.isPending || updateMutation.isPending}
        initialValues={
          editing
            ? {
                username: editing.username,
                displayName: editing.displayName,
                isActive: editing.isActive,
              }
            : null
        }
      />
    </div>
  );
}
