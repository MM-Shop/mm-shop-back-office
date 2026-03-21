import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Layout, Menu, Dropdown, Button, Typography, theme } from 'antd';
import {
  DashboardOutlined,
  ApartmentOutlined,
  TagsOutlined,
  AppstoreOutlined,
  UserOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons';
import { useAuth } from '@/hooks/useAuth';

const { Header, Sider, Content } = Layout;

const menuItems = [
  { key: '/', icon: <DashboardOutlined />, label: 'Dashboard' },
  { key: '/categories', icon: <ApartmentOutlined />, label: 'Categories' },
  { key: '/criteria', icon: <TagsOutlined />, label: 'Criteria' },
  { key: '/product-groups', icon: <AppstoreOutlined />, label: 'Product Groups' },
  { key: '/users', icon: <UserOutlined />, label: 'Admin Users' },
];

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { token: themeToken } = theme.useToken();

  const selectedKey = menuItems.find(
    (item) => item.key !== '/' && location.pathname.startsWith(item.key),
  )?.key ?? '/';

  return (
    <Layout className="min-h-screen">
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        breakpoint="lg"
        onBreakpoint={(broken) => setCollapsed(broken)}
        className="!fixed left-0 top-0 bottom-0 z-10 overflow-auto"
      >
        <div className="flex h-16 items-center justify-center">
          <Typography.Title level={4} className="!mb-0 !text-white">
            {collapsed ? 'MM' : 'MM Shop'}
          </Typography.Title>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout style={{ marginLeft: collapsed ? 80 : 200, transition: 'margin-left 0.2s' }}>
        <Header
          className="flex items-center justify-between px-6"
          style={{ background: themeToken.colorBgContainer }}
        >
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
          />
          <Dropdown
            menu={{
              items: [
                {
                  key: 'logout',
                  icon: <LogoutOutlined />,
                  label: 'Logout',
                  onClick: logout,
                },
              ],
            }}
          >
            <Button type="text">
              <UserOutlined /> {user?.displayName}
            </Button>
          </Dropdown>
        </Header>
        <Content className="m-6 p-6 rounded-lg" style={{ background: themeToken.colorBgContainer }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
