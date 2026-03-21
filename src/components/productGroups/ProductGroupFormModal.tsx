import { useEffect } from 'react';
import { Form, Input, Modal, Select, TreeSelect } from 'antd';
import SlugInput from '@/components/shared/SlugInput';
import type { CategoryTreeNode } from '@/types/category';
import type { CriteriaDefinition } from '@/types/criteria';

interface ProductGroupFormModalProps {
  open: boolean;
  onCancel: () => void;
  onSubmit: (values: Record<string, unknown>) => void;
  loading?: boolean;
  initialValues?: Record<string, unknown> | null;
  categories: CategoryTreeNode[];
  criteria: CriteriaDefinition[];
}

function toTreeSelectData(
  nodes: CategoryTreeNode[],
): { value: string; title: string; children: ReturnType<typeof toTreeSelectData> }[] {
  return nodes.map((node) => ({
    value: node.id,
    title: node.name,
    children: toTreeSelectData(node.children),
  }));
}

export default function ProductGroupFormModal({
  open,
  onCancel,
  onSubmit,
  loading,
  initialValues,
  categories,
  criteria,
}: ProductGroupFormModalProps) {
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
      title={isEdit ? 'Edit Product Group' : 'Create Product Group'}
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
          name="categoryId"
          label="Category"
          rules={[{ required: true, message: 'Category is required' }]}
        >
          <TreeSelect
            treeData={toTreeSelectData(categories)}
            placeholder="Select a category"
            treeDefaultExpandAll
          />
        </Form.Item>
        <Form.Item name="description" label="Description">
          <Input.TextArea rows={3} />
        </Form.Item>
        {!isEdit && (
          <Form.Item name="criteriaIds" label="Criteria">
            <Select
              mode="multiple"
              placeholder="Select criteria"
              options={criteria.map((c) => ({ value: c.id, label: c.name }))}
            />
          </Form.Item>
        )}
      </Form>
    </Modal>
  );
}
