import { useEffect } from 'react';
import { Form, Input, InputNumber, Modal, Switch, Typography } from 'antd';
import CriteriaValueField from '@/components/shared/CriteriaValueField';
import type { ProductGroupCriteria } from '@/types/productGroup';
import type { ValueType } from '@/types/criteria';

interface ProductFormModalProps {
  open: boolean;
  onCancel: () => void;
  onSubmit: (values: Record<string, unknown>) => void;
  loading?: boolean;
  initialValues?: Record<string, unknown> | null;
  criteriaConfig: ProductGroupCriteria[];
}

export default function ProductFormModal({
  open,
  onCancel,
  onSubmit,
  loading,
  initialValues,
  criteriaConfig,
}: ProductFormModalProps) {
  const [form] = Form.useForm();
  const isEdit = !!initialValues;

  useEffect(() => {
    if (open) {
      form.resetFields();
      if (initialValues) {
        form.setFieldsValue(initialValues);
      }
    }
  }, [open, initialValues, form]);

  return (
    <Modal
      title={isEdit ? 'Edit Product' : 'Create Product'}
      open={open}
      onCancel={onCancel}
      onOk={() => form.submit()}
      confirmLoading={loading}
      destroyOnClose
    >
      <Form form={form} layout="vertical" onFinish={onSubmit}>
        <Form.Item
          name="sku"
          label="SKU"
          rules={[{ required: true, message: 'SKU is required' }]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          name="name"
          label="Name"
          rules={[{ required: true, message: 'Name is required' }]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          name="price"
          label="Price"
          rules={[{ required: true, message: 'Price is required' }]}
        >
          <InputNumber className="!w-full" min={0.01} precision={2} />
        </Form.Item>
        <Form.Item name="stockQty" label="Stock Quantity" initialValue={0}>
          <InputNumber className="!w-full" min={0} />
        </Form.Item>
        <Form.Item name="isActive" label="Active" valuePropName="checked" initialValue={true}>
          <Switch />
        </Form.Item>
        {criteriaConfig.length > 0 && (
          <>
            <Typography.Title level={5}>Criteria Values</Typography.Title>
            {criteriaConfig.map((c) => (
              <CriteriaValueField
                key={c.criteria_definition_id}
                criteriaSlug={c.slug}
                criteriaName={c.name}
                valueType={c.value_type as ValueType}
              />
            ))}
          </>
        )}
      </Form>
    </Modal>
  );
}
