import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Modal, Space, Table, Typography, message } from 'antd';
import { DeleteOutlined, EditOutlined, EyeOutlined, PlusOutlined } from '@ant-design/icons';
import {
  useGetProductGroupsQuery,
  useCreateProductGroupMutation,
  useUpdateProductGroupMutation,
  useDeleteProductGroupMutation,
} from '@/store/api/productGroupsApi';
import { useGetCategoriesQuery } from '@/store/api/categoriesApi';
import { useGetCriteriaQuery } from '@/store/api/criteriaApi';
import ProductGroupFormModal from '@/components/productGroups/ProductGroupFormModal';
import type {
  ProductGroup,
  CreateProductGroupRequest,
  UpdateProductGroupRequest,
} from '@/types/productGroup';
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
  const { data: groups = [], isLoading } = useGetProductGroupsQuery();
  const { data: categories = [] } = useGetCategoriesQuery();
  const { data: criteria = [] } = useGetCriteriaQuery();
  const [createGroup, { isLoading: isCreating }] = useCreateProductGroupMutation();
  const [updateGroup, { isLoading: isUpdating }] = useUpdateProductGroupMutation();
  const [deleteGroup] = useDeleteProductGroupMutation();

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

  const handleSubmit = async (values: Record<string, unknown>) => {
    try {
      if (editing) {
        await updateGroup({
          id: editing.id,
          data: values as UpdateProductGroupRequest,
        }).unwrap();
        message.success('Product group updated');
      } else {
        await createGroup(values as unknown as CreateProductGroupRequest).unwrap();
        message.success('Product group created');
      }
      setModalOpen(false);
    } catch {
      message.error(editing ? 'Failed to update product group' : 'Failed to create product group');
    }
  };

  const handleDelete = (id: string) => {
    Modal.confirm({
      title: 'Delete product group?',
      content: 'This will also delete all products in this group.',
      okText: 'Delete',
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await deleteGroup(id).unwrap();
          message.success('Product group deleted');
        } catch {
          message.error('Failed to delete product group');
        }
      },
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
        loading={isCreating || isUpdating}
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
