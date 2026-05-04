import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Descriptions, Divider, Modal, Space, Spin, Table, Tag, Typography, message } from 'antd';
import { ArrowLeftOutlined, DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import {
  useGetProductGroupQuery,
  useUpdateGroupCriteriaMutation,
} from '@/store/api/productGroupsApi';
import {
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
} from '@/store/api/productsApi';
import { useGetCriteriaQuery } from '@/store/api/criteriaApi';
import GroupCriteriaManager from '@/components/productGroups/GroupCriteriaManager';
import ProductFormModal from '@/components/products/ProductFormModal';
import type { ProductVariant } from '@/types/productGroup';

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => Math.round(n).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function extractHex(v: unknown): string | null {
  if (typeof v === 'string') return v;
  if (v && typeof v === 'object') {
    const obj = v as Record<string, unknown>;
    if (typeof obj.hex === 'string') return obj.hex;
    if (typeof obj.originalInput === 'string') return obj.originalInput;
    const meta = obj.metaColor as Record<string, unknown> | undefined;
    if (meta && typeof meta.r === 'number' && typeof meta.g === 'number' && typeof meta.b === 'number') {
      return rgbToHex(meta.r, meta.g, meta.b);
    }
  }
  return null;
}

export default function ProductGroupDetailPage() {
  const { id } = useParams<{ id: string }>();
  const groupId = id ?? '';
  const navigate = useNavigate();
  const { data: detail, isLoading } = useGetProductGroupQuery(groupId, { skip: !groupId });
  const { data: allCriteria = [] } = useGetCriteriaQuery();
  const [updateGroupCriteria, { isLoading: isSavingCriteria }] = useUpdateGroupCriteriaMutation();
  const [createProduct, { isLoading: isCreatingProduct }] = useCreateProductMutation();
  const [updateProduct, { isLoading: isUpdatingProduct }] = useUpdateProductMutation();
  const [deleteProduct] = useDeleteProductMutation();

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

  const handleProductSubmit = async (values: Record<string, unknown>) => {
    const criteriaValues = criteriaConfig.map((c) => ({
      criteriaDefinitionId: c.criteria_definition_id,
      value: { value: (values.criteriaValues as Record<string, unknown>)?.[c.slug] ?? null },
    }));

    try {
      if (editingProduct) {
        await updateProduct({
          groupId,
          id: editingProduct.id,
          data: {
            sku: values.sku as string,
            name: values.name as string,
            price: values.price as number,
            stockQty: values.stockQty as number,
            isActive: values.isActive as boolean,
            criteriaValues,
          },
        }).unwrap();
        message.success('Product updated');
      } else {
        await createProduct({
          groupId,
          data: {
            productGroupId: groupId,
            sku: values.sku as string,
            name: values.name as string,
            price: values.price as number,
            stockQty: values.stockQty as number,
            isActive: values.isActive as boolean,
            criteriaValues,
          },
        }).unwrap();
        message.success('Product created');
      }
      setModalOpen(false);
    } catch {
      message.error(editingProduct ? 'Failed to update product' : 'Failed to create product');
    }
  };

  const handleDeleteProduct = (productId: string) => {
    Modal.confirm({
      title: 'Delete product?',
      content: 'This action cannot be undone.',
      okText: 'Delete',
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await deleteProduct({ groupId, id: productId }).unwrap();
          message.success('Product deleted');
        } catch {
          message.error('Failed to delete product');
        }
      },
    });
  };

  const handleSaveCriteria = async (criteriaIds: string[]) => {
    try {
      await updateGroupCriteria({
        groupId,
        data: {
          criteria: criteriaIds.map((cid, i) => ({
            criteriaDefinitionId: cid,
            sortOrder: i,
          })),
        },
      }).unwrap();
      message.success('Criteria updated');
    } catch {
      message.error('Failed to update criteria');
    }
  };

  const dynamicColumns = criteriaConfig.map((c) => ({
    title: c.name,
    dataIndex: ['criteria', c.slug],
    render: (val: unknown) => {
      if (val == null) return '-';

      let v: unknown = val;
      if (typeof val === 'object' && val !== null) {
        const obj = val as Record<string, unknown>;
        if ('value' in obj) v = obj.value;
        else if ('hex' in obj) v = obj.hex;
        else if ('label' in obj) v = obj.label;
      }

      if (c.value_type === 'color') {
        const hex = extractHex(v);
        if (!hex) return '-';
        return (
          <span className="inline-flex items-center gap-1">
            <span
              className="inline-block h-4 w-4 rounded border"
              style={{ backgroundColor: hex }}
            />
            {hex}
          </span>
        );
      }
      if (c.value_type === 'boolean') return v ? 'Yes' : 'No';
      if (v == null) return '-';
      if (typeof v === 'object') return '-';
      return String(v);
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
            let val: unknown = raw;
            if (raw && typeof raw === 'object') {
              const obj = raw as Record<string, unknown>;
              if ('value' in obj) val = obj.value;
              else if ('hex' in obj) val = obj.hex;
            }
            if (c.value_type === 'color') {
              val = extractHex(val) ?? null;
            }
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
        loading={isSavingCriteria}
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
        loading={isCreatingProduct || isUpdatingProduct}
        initialValues={productInitialValues}
        criteriaConfig={criteriaConfig}
      />
    </div>
  );
}
