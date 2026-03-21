import { createBrowserRouter, Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import AdminLayout from '@/components/layout/AdminLayout';
import LoginPage from '@/pages/LoginPage';
import DashboardPage from '@/pages/DashboardPage';
import CategoriesPage from '@/pages/CategoriesPage';
import CriteriaPage from '@/pages/CriteriaPage';
import ProductGroupsPage from '@/pages/ProductGroupsPage';
import ProductGroupDetailPage from '@/pages/ProductGroupDetailPage';
import AdminUsersPage from '@/pages/AdminUsersPage';
import type { ReactNode } from 'react';

function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: (
      <RequireAuth>
        <AdminLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'categories', element: <CategoriesPage /> },
      { path: 'criteria', element: <CriteriaPage /> },
      { path: 'product-groups', element: <ProductGroupsPage /> },
      { path: 'product-groups/:id', element: <ProductGroupDetailPage /> },
      { path: 'users', element: <AdminUsersPage /> },
    ],
  },
]);
