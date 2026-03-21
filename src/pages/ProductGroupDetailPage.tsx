import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Descriptions, Divider, Modal, Space, Spin, Table, Tag, Typography } from 'antd';
import { ArrowLeftOutlined, DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { useProductGroup, useUpdateGroupCriteria } from '@/hooks/useProductGroups';
import { useCreateProduct, useUpdateProduct, useDeleteProduct } from '@/hooks/useProducts';
import { useCriteria } from '@/hooks/useCriteria';
import GroupCriteriaManager from '@/components/productGroups/GroupCriteriaManager';
import ProductFormModal from '@/components/products/ProductFormModal';
import type { ProductVariant } from '@/types/productGroup';

export default function ProductGroupDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: detail, isLoading } = useProductGroup(id!);
  const { data: allCriteria = [] } = useCriteria();
  const updateCriteriaMutation = useUpdateGroupCriteria(id!);
  const createProductMutation = useCreateProduct(id!);
  const updateProductMutation = useUpdateProduct(id!);
  const deleteProductMutation = useDeleteProduct(id!);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductVariant | null>(null);

  if (isLoading || !detail) {
    return <Spin className="flex justify-center p-12" />;
  }

  const { group, criteriaConfig, variants } = detail;

  const openCreateProduct = () => {
    setEditingProduct(null);
    setModalOpen(true);
  };

  const openEditProduct = (record: ProductVariant) => {
    setEditingProduct(record);
    setModalOpen(true);
  };

  const handleProductSubmit = (values: Record<string, unknown>) => {
    const criteriaValues = criteriaConfig.map((c) => ({
      criteriaDefinitionId: c.criteria_definition_id,
      value: { value: (values.criteriaValues as Record<string, unknown>)?.[c.slug] ?? null },
    }));

    if (editingProduct) {
      updateProductMutation.mutate(
        {
          id: editingProduct.id,
          data: {
            sku: values.sku as string,
            name: values.name as string,
            price: values.price as number,
            stockQty: values.stockQty as number,
            isActive: values.isActive as boolean,
            criteriaValues,
          },
        },
        { onSuccess: () => setModalOpen(false) },
      );
    } else {
      createProductMutation.mutate(
        {
          productGroupId: id!,
          sku: values.sku as string,
          name: values.name as string,
          price: values.price as number,
          stockQty: values.stockQty as number,
          isActive: values.isActive as boolean,
          criteriaValues,
        },
        { onSuccess: () => setModalOpen(false) },
      );
    }
  };

  const handleDeleteProduct = (productId: string) => {
    Modal.confirm({
      title: 'Delete product?',
      content: 'This action cannot be undone.',
      okText: 'Delete',
      okButtonProps: { danger: true },
      onOk: () => deleteProductMutation.mutateAsync(productId),
    });
  };

  const handleSaveCriteria = (criteriaIds: string[]) => {
    updateCriteriaMutation.mutate({
      criteria: criteriaIds.map((cid, i) => ({
        criteriaDefinitionId: cid,
        sortOrder: i,
      })),
    });
  };

  const dynamicColumns = criteriaConfig.map((c) => ({
    title: c.name,
    dataIndex: ['criteria', c.slug],
    render: (val: unknown) => {
      if (val == null) return '-';
      if (typeof val === 'object' && val !== null && 'value' in val) {
        const v = (val as { value: unknown }).value;
        if (c.value_type === 'color' && typeof v === 'string') {
          return (
            <span className="inline-flex items-center gap-1">
              <span
                className="inline-block h-4 w-4 rounded border"
                style={{ backgroundColor: v }}
              />
              {v}
            </span>
          );
        }
        if (c.value_type === 'boolean') return v ? 'Yes' : 'No';
        return String(v ?? '-');
      }
      return String(val);
    },
  }));

  const productInitialValues = editingProduct
    ? {
        sku: editingProduct.sku,
        name: editingProduct.name,
        price: editingProduct.price,
        stockQty: editingProduct.stock_qty,
        isActive: editingProduct.is_active,
        criteriaValues: Object.fromEntries(
          criteriaConfig.map((c) => {
            const raw = editingProduct.criteria[c.slug];
            const val = raw && typeof raw === 'object' && 'value' in raw ? (raw as { value: unknown }).value : raw;
            return [c.slug, val];
          }),
        ),
      }
    : null;

  return (
    <div>
      <Button
        icon={<ArrowLeftOutlined />}
        type="text"
        onClick={() => navigate('/product-groups')}
        className="!mb-4"
      >
        Back to Product Groups
      </Button>

      <Typography.Title level={3}>{group.name}</Typography.Title>
      <Descriptions bordered size="small" column={2} className="mb-6">
        <Descriptions.Item label="Slug">{group.slug}</Descriptions.Item>
        <Descriptions.Item label="Category ID">{group.category_id}</Descriptions.Item>
        <Descriptions.Item label="Description" span={2}>
          {group.description || '-'}
        </Descriptions.Item>
      </Descriptions>

      <GroupCriteriaManager
        assignedCriteria={criteriaConfig}
        allCriteria={allCriteria}
        onSave={handleSaveCriteria}
        loading={updateCriteriaMutation.isPending}
      />

      <Divider />

      <div className="mb-4 flex items-center justify-between">
        <Typography.Title level={4} className="!mb-0">Variants</Typography.Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreateProduct}>
          Add Variant
        </Button>
      </div>
      <Table
        dataSource={variants}
        rowKey="id"
        pagination={false}
        columns={[
          { title: 'SKU', dataIndex: 'sku', width: 140 },
          { title: 'Name', dataIndex: 'name' },
          {
            title: 'Price',
            dataIndex: 'price',
            width: 100,
            render: (v: number) => `$${Number(v).toFixed(2)}`,
          },
          { title: 'Stock', dataIndex: 'stock_qty', width: 80 },
          {
            title: 'Active',
            dataIndex: 'is_active',
            width: 80,
            render: (v: boolean) => <Tag color={v ? 'green' : 'red'}>{v ? 'Yes' : 'No'}</Tag>,
          },
          ...dynamicColumns,
          {
            title: 'Actions',
            width: 120,
            render: (_: unknown, record: ProductVariant) => (
              <Space>
                <Button size="small" icon={<EditOutlined />} onClick={() => openEditProduct(record)} />
                <Button
                  size="small"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => handleDeleteProduct(record.id)}
                />
              </Space>
            ),
          },
        ]}
      />

      <ProductFormModal
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onSubmit={handleProductSubmit}
        loading={createProductMutation.isPending || updateProductMutation.isPending}
        initialValues={productInitialValues}
        criteriaConfig={criteriaConfig}
      />
    </div>
  );
}
