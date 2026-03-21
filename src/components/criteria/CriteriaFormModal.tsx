import { useEffect } from 'react';
import { Form, Input, InputNumber, Modal, Select } from 'antd';
import SlugInput from '@/components/shared/SlugInput';
import type { ValueType } from '@/types/criteria';

interface CriteriaFormModalProps {
  open: boolean;
  onCancel: () => void;
  onSubmit: (values: Record<string, unknown>) => void;
  loading?: boolean;
  initialValues?: Record<string, unknown> | null;
}

const valueTypeOptions: { value: ValueType; label: string }[] = [
  { value: 'string', label: 'String' },
  { value: 'number', label: 'Number' },
  { value: 'color', label: 'Color' },
  { value: 'boolean', label: 'Boolean' },
];

export default function CriteriaFormModal({
  open,
  onCancel,
  onSubmit,
  loading,
  initialValues,
}: CriteriaFormModalProps) {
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
      title={isEdit ? 'Edit Criteria' : 'Create Criteria'}
      open={open}
      onCancel={onCancel}
      onOk={() => form.submit()}
      confirmLoading={loading}
      destroyOnClose
    >
      <Form form={form} layout="vertical" onFinish={onSubmit}>
        <Form.Item
          name="name"
          label="Name"
          rules={[{ required: true, message: 'Name is required' }]}
        >
          <Input />
        </Form.Item>
        <SlugInput />
        <Form.Item
          name="valueType"
          label="Value Type"
          rules={[{ required: true, message: 'Value type is required' }]}
        >
          <Select options={valueTypeOptions} />
        </Form.Item>
        <Form.Item name="sortOrder" label="Sort Order" initialValue={0}>
          <InputNumber className="!w-full" />
        </Form.Item>
      </Form>
    </Modal>
  );
}
