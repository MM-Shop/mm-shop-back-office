import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Modal, Space, Table, Typography } from 'antd';
import { DeleteOutlined, EditOutlined, EyeOutlined, PlusOutlined } from '@ant-design/icons';
import {
  useProductGroups,
  useCreateProductGroup,
  useUpdateProductGroup,
  useDeleteProductGroup,
} from '@/hooks/useProductGroups';
import { useCategories } from '@/hooks/useCategories';
import { useCriteria } from '@/hooks/useCriteria';
import ProductGroupFormModal from '@/components/productGroups/ProductGroupFormModal';
import type { ProductGroup } from '@/types/productGroup';
import type { CategoryTreeNode } from '@/types/category';

function flattenCategories(nodes: CategoryTreeNode[]): Map<string, string> {
  const map = new Map<string, string>();
  const walk = (list: CategoryTreeNode[]) => {
    for (const n of list) {
      map.set(n.id, n.name);
      walk(n.children);
    }
  };
  walk(nodes);
  return map;
}

export default function ProductGroupsPage() {
  const navigate = useNavigate();
  const { data: groups = [], isLoading } = useProductGroups();
  const { data: categories = [] } = useCategories();
  const { data: criteria = [] } = useCriteria();
  const createMutation = useCreateProductGroup();
  const updateMutation = useUpdateProductGroup();
  const deleteMutation = useDeleteProductGroup();

  const categoryMap = useMemo(() => flattenCategories(categories), [categories]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProductGroup | null>(null);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (record: ProductGroup) => {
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
      title: 'Delete product group?',
      content: 'This will also delete all products in this group.',
      okText: 'Delete',
      okButtonProps: { danger: true },
      onOk: () => deleteMutation.mutateAsync(id),
    });
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <Typography.Title level={3} className="!mb-0">Product Groups</Typography.Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          Create
        </Button>
      </div>
      <Table
        dataSource={groups}
        rowKey="id"
        loading={isLoading}
        columns={[
          { title: 'Name', dataIndex: 'name' },
          { title: 'Slug', dataIndex: 'slug' },
          {
            title: 'Category',
            dataIndex: 'category_id',
            render: (id: string) => categoryMap.get(id) ?? id,
          },
          {
            title: 'Description',
            dataIndex: 'description',
            ellipsis: true,
          },
          {
            title: 'Actions',
            width: 160,
            render: (_: unknown, record: ProductGroup) => (
              <Space>
                <Button
                  size="small"
                  icon={<EyeOutlined />}
                  onClick={() => navigate(`/product-groups/${record.id}`)}
                />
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
      <ProductGroupFormModal
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        loading={createMutation.isPending || updateMutation.isPending}
        initialValues={
          editing
            ? {
                name: editing.name,
                slug: editing.slug,
                categoryId: editing.category_id,
                description: editing.description,
              }
            : null
        }
        categories={categories}
        criteria={criteria}
      />
    </div>
  );
}
