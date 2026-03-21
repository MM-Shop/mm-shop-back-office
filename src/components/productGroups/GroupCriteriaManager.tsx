import { useState } from 'react';
import { Button, Select, Space, Table, Typography } from 'antd';
import { SaveOutlined } from '@ant-design/icons';
import type { CriteriaDefinition } from '@/types/criteria';
import type { ProductGroupCriteria } from '@/types/productGroup';

interface GroupCriteriaManagerProps {
  assignedCriteria: ProductGroupCriteria[];
  allCriteria: CriteriaDefinition[];
  onSave: (criteriaIds: string[]) => void;
  loading?: boolean;
}

export default function GroupCriteriaManager({
  assignedCriteria,
  allCriteria,
  onSave,
  loading,
}: GroupCriteriaManagerProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>(
    assignedCriteria.map((c) => c.criteria_definition_id),
  );

  const handleSave = () => {
    onSave(selectedIds);
  };

  return (
    <div>
      <Typography.Title level={5}>Assigned Criteria</Typography.Title>
      <Space.Compact className="mb-4 w-full">
        <Select
          mode="multiple"
          className="!w-full"
          placeholder="Select criteria to assign"
          value={selectedIds}
          onChange={setSelectedIds}
          options={allCriteria.map((c) => ({ value: c.id, label: `${c.name} (${c.value_type})` }))}
        />
        <Button icon={<SaveOutlined />} type="primary" onClick={handleSave} loading={loading}>
          Save
        </Button>
      </Space.Compact>
      <Table
        size="small"
        dataSource={assignedCriteria}
        rowKey="id"
        pagination={false}
        columns={[
          { title: 'Name', dataIndex: 'name' },
          { title: 'Slug', dataIndex: 'slug' },
          { title: 'Type', dataIndex: 'value_type' },
        ]}
      />
    </div>
  );
}
