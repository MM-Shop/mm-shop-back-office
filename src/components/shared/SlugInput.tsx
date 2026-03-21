import { useEffect, useState } from 'react';
import { Form, Input } from 'antd';
import { LockOutlined, UnlockOutlined } from '@ant-design/icons';

interface SlugInputProps {
  nameField?: string;
}

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-');
}

export default function SlugInput({ nameField = 'name' }: SlugInputProps) {
  const form = Form.useFormInstance();
  const nameValue = Form.useWatch(nameField, form);
  const [locked, setLocked] = useState(true);

  useEffect(() => {
    if (locked && nameValue) {
      form.setFieldValue('slug', toSlug(nameValue));
    }
  }, [nameValue, locked, form]);

  return (
    <Form.Item
      name="slug"
      label="Slug"
      rules={[{ required: true, message: 'Slug is required' }]}
    >
      <Input
        readOnly={locked}
        suffix={
          locked ? (
            <LockOutlined onClick={() => setLocked(false)} className="cursor-pointer text-gray-400" />
          ) : (
            <UnlockOutlined onClick={() => setLocked(true)} className="cursor-pointer text-blue-500" />
          )
        }
      />
    </Form.Item>
  );
}
