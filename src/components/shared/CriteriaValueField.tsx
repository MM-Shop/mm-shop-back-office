import { ColorPicker, Form, Input, InputNumber, Switch } from 'antd';
import type { Color } from 'antd/es/color-picker';
import type { ValueType } from '@/types/criteria';

interface CriteriaValueFieldProps {
  criteriaSlug: string;
  criteriaName: string;
  valueType: ValueType;
}

export default function CriteriaValueField({
  criteriaSlug,
  criteriaName,
  valueType,
}: CriteriaValueFieldProps) {
  const fieldName = ['criteriaValues', criteriaSlug];

  switch (valueType) {
    case 'number':
      return (
        <Form.Item name={fieldName} label={criteriaName}>
          <InputNumber className="!w-full" />
        </Form.Item>
      );
    case 'color':
      return (
        <Form.Item
          name={fieldName}
          label={criteriaName}
          getValueFromEvent={(color: Color) => color.toHexString()}
        >
          <ColorPicker format="hex" showText />
        </Form.Item>
      );
    case 'boolean':
      return (
        <Form.Item name={fieldName} label={criteriaName} valuePropName="checked">
          <Switch />
        </Form.Item>
      );
    case 'string':
    default:
      return (
        <Form.Item name={fieldName} label={criteriaName}>
          <Input />
        </Form.Item>
      );
  }
}
