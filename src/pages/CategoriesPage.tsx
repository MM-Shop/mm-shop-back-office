import { useState } from 'react';
import { Button, Modal, Space, Table, Typography, message } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import {
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} from '@/store/api/categoriesApi';
import CategoryFormModal from '@/components/categories/CategoryFormModal';
import type {
  CategoryTreeNode,
  CreateCategoryRequest,
  UpdateCategoryRequest,
} from '@/types/category';

export default function CategoriesPage() {
  const { data: categories = [], isLoading } = useGetCategoriesQuery();
  const [createCategory, { isLoading: isCreating }] = useCreateCategoryMutation();
  const [updateCategory, { isLoading: isUpdating }] = useUpdateCategoryMutation();
  const [deleteCategory] = useDeleteCategoryMutation();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryTreeNode | null>(null);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (record: CategoryTreeNode) => {
    setEditing(record);
    setModalOpen(true);
  };

  const handleSubmit = async (values: Record<string, unknown>) => {
    try {
      if (editing) {
        await updateCategory({
          id: editing.id,
          data: values as UpdateCategoryRequest,
        }).unwrap();
        message.success('Category updated');
      } else {
        await createCategory(values as unknown as CreateCategoryRequest).unwrap();
        message.success('Category created');
      }
      setModalOpen(false);
    } catch {
      message.error(editing ? 'Failed to update category' : 'Failed to create category');
    }
  };

  const handleDelete = (id: string) => {
    Modal.confirm({
      title: 'Delete category?',
      content: 'This action cannot be undone.',
      okText: 'Delete',
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await deleteCategory(id).unwrap();
          message.success('Category deleted');
        } catch {
          message.error('Failed to delete category');
        }
      },
    });
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <Typography.Title level={3} className="!mb-0">Categories</Typography.Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          Create
        </Button>
      </div>
      <Table
        dataSource={categories}
        rowKey="id"
        loading={isLoading}
        pagination={false}
        expandable={{ defaultExpandAllRows: true, childrenColumnName: 'children' }}
        columns={[
          { title: 'Name', dataIndex: 'name' },
          { title: 'Slug', dataIndex: 'slug' },
          { title: 'Sort Order', dataIndex: 'sortOrder', width: 120 },
          {
            title: 'Actions',
            width: 120,
            render: (_: unknown, record: CategoryTreeNode) => (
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
      <CategoryFormModal
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        loading={isCreating || isUpdating}
        initialValues={
          editing
            ? { name: editing.name, slug: editing.slug, parentId: editing.parentId, sortOrder: editing.sortOrder }
            : null
        }
        treeData={categories}
        editingId={editing?.id}
      />
    </div>
  );
}
