import { useEffect } from 'react';
import { Form, Input, InputNumber, Modal, TreeSelect } from 'antd';
import SlugInput from '@/components/shared/SlugInput';
import type { CategoryTreeNode } from '@/types/category';

interface CategoryFormModalProps {
  open: boolean;
  onCancel: () => void;
  onSubmit: (values: Record<string, unknown>) => void;
  loading?: boolean;
  initialValues?: Record<string, unknown> | null;
  treeData: CategoryTreeNode[];
  editingId?: string | null;
}

function toTreeSelectData(
  nodes: CategoryTreeNode[],
  excludeId?: string | null,
): { value: string; title: string; children: ReturnType<typeof toTreeSelectData> }[] {
  return nodes
    .filter((n) => n.id !== excludeId)
    .map((node) => ({
      value: node.id,
      title: node.name,
      children: toTreeSelectData(node.children, excludeId),
    }));
}

export default function CategoryFormModal({
  open,
  onCancel,
  onSubmit,
  loading,
  initialValues,
  treeData,
  editingId,
}: CategoryFormModalProps) {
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
      title={isEdit ? 'Edit Category' : 'Create Category'}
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
        <Form.Item name="parentId" label="Parent Category">
          <TreeSelect
            treeData={toTreeSelectData(treeData, editingId)}
            placeholder="None (root category)"
            allowClear
            treeDefaultExpandAll
          />
        </Form.Item>
        <Form.Item name="sortOrder" label="Sort Order" initialValue={0}>
          <InputNumber className="!w-full" />
        </Form.Item>
      </Form>
    </Modal>
  );
}
