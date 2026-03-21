import { useEffect } from 'react';
import { Form, Input, Modal, Switch } from 'antd';

interface AdminUserFormModalProps {
  open: boolean;
  onCancel: () => void;
  onSubmit: (values: Record<string, unknown>) => void;
  loading?: boolean;
  initialValues?: Record<string, unknown> | null;
}

export default function AdminUserFormModal({
  open,
  onCancel,
  onSubmit,
  loading,
  initialValues,
}: AdminUserFormModalProps) {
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
      title={isEdit ? 'Edit User' : 'Create User'}
      open={open}
      onCancel={onCancel}
      onOk={() => form.submit()}
      confirmLoading={loading}
      destroyOnClose
    >
      <Form form={form} layout="vertical" onFinish={onSubmit}>
        <Form.Item
          name="username"
          label="Username"
          rules={[{ required: !isEdit, message: 'Username is required' }]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          name="password"
          label="Password"
          rules={isEdit ? [] : [{ required: true, message: 'Password is required' }]}
        >
          <Input.Password
            placeholder={isEdit ? 'Leave blank to keep current' : ''}
          />
        </Form.Item>
        <Form.Item
          name="displayName"
          label="Display Name"
          rules={[{ required: !isEdit, message: 'Display name is required' }]}
        >
          <Input />
        </Form.Item>
        {isEdit && (
          <Form.Item name="isActive" label="Active" valuePropName="checked">
            <Switch />
          </Form.Item>
        )}
      </Form>
    </Modal>
  );
}
