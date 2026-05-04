import { useState } from 'react';
import { Button, Modal, Space, Table, Tag, Typography, message } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import {
  useGetCriteriaQuery,
  useCreateCriteriaMutation,
  useUpdateCriteriaMutation,
  useDeleteCriteriaMutation,
} from '@/store/api/criteriaApi';
import CriteriaFormModal from '@/components/criteria/CriteriaFormModal';
import type {
  CriteriaDefinition,
  CreateCriteriaRequest,
  UpdateCriteriaRequest,
} from '@/types/criteria';

const typeColors: Record<string, string> = {
  string: 'blue',
  number: 'green',
  color: 'purple',
  boolean: 'orange',
};

export default function CriteriaPage() {
  const { data: criteria = [], isLoading } = useGetCriteriaQuery();
  const [createCriteria, { isLoading: isCreating }] = useCreateCriteriaMutation();
  const [updateCriteria, { isLoading: isUpdating }] = useUpdateCriteriaMutation();
  const [deleteCriteria] = useDeleteCriteriaMutation();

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

  const handleSubmit = async (values: Record<string, unknown>) => {
    try {
      if (editing) {
        await updateCriteria({
          id: editing.id,
          data: values as UpdateCriteriaRequest,
        }).unwrap();
        message.success('Criteria updated');
      } else {
        await createCriteria(values as unknown as CreateCriteriaRequest).unwrap();
        message.success('Criteria created');
      }
      setModalOpen(false);
    } catch {
      message.error(editing ? 'Failed to update criteria' : 'Failed to create criteria');
    }
  };

  const handleDelete = (id: string) => {
    Modal.confirm({
      title: 'Delete criteria?',
      content: 'This action cannot be undone.',
      okText: 'Delete',
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await deleteCriteria(id).unwrap();
          message.success('Criteria deleted');
        } catch {
          message.error('Failed to delete criteria');
        }
      },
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
        loading={isCreating || isUpdating}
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
