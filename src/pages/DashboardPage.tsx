import { Card, Typography } from 'antd';
import { useAuth } from '@/hooks/useAuth';

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div>
      <Typography.Title level={3}>Dashboard</Typography.Title>
      <Card>
        <Typography.Text>
          Welcome back, <strong>{user?.displayName}</strong>! Use the sidebar to manage your shop.
        </Typography.Text>
      </Card>
    </div>
  );
}
