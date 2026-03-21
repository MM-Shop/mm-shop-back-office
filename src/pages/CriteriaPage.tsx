import { useState } from 'react';
import { Button, Modal, Space, Table, Tag, Typography } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import {
  useCriteria,
  useCreateCriteria,
  useUpdateCriteria,
  useDeleteCriteria,
} from '@/hooks/useCriteria';
import CriteriaFormModal from '@/components/criteria/CriteriaFormModal';
import type { CriteriaDefinition } from '@/types/criteria';

const typeColors: Record<string, string> = {
  string: 'blue',
  number: 'green',
  color: 'purple',
  boolean: 'orange',
};

export default function CriteriaPage() {
  const { data: criteria = [], isLoading } = useCriteria();
  const createMutation = useCreateCriteria();
  const updateMutation = useUpdateCriteria();
  const deleteMutation = useDeleteCriteria();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CriteriaDefinition | null>(null);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (record: CriteriaDefinition) => {
    setEditing(record);
    setModalOpen(true);
  };

  const handleSubmit = (values: Record<string, unknown>) => {
    if (editing) {
      updateMutation.mutate(
        { id: editing.id, data: values },
        { onSuccess: () => setModalOpen(false) },
      );
    } else {
      createMutation.mutate(values as never, { onSuccess: () => setModalOpen(false) });
    }
  };

  const handleDelete = (id: string) => {
    Modal.confirm({
      title: 'Delete criteria?',
      content: 'This action cannot be undone.',
      okText: 'Delete',
      okButtonProps: { danger: true },
      onOk: () => deleteMutation.mutateAsync(id),
    });
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <Typography.Title level={3} className="!mb-0">Criteria</Typography.Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          Create
        </Button>
      </div>
      <Table
        dataSource={criteria}
        rowKey="id"
        loading={isLoading}
        pagination={false}
        columns={[
          { title: 'Name', dataIndex: 'name' },
          { title: 'Slug', dataIndex: 'slug' },
          {
            title: 'Type',
            dataIndex: 'value_type',
            render: (type: string) => (
              <Tag color={typeColors[type] ?? 'default'}>{type}</Tag>
            ),
          },
          { title: 'Sort Order', dataIndex: 'sort_order', width: 120 },
          {
            title: 'Actions',
            width: 120,
            render: (_: unknown, record: CriteriaDefinition) => (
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
      <CriteriaFormModal
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        loading={createMutation.isPending || updateMutation.isPending}
        initialValues={
          editing
            ? {
                name: editing.name,
                slug: editing.slug,
                valueType: editing.value_type,
                sortOrder: editing.sort_order,
              }
            : null
        }
      />
    </div>
  );
}
