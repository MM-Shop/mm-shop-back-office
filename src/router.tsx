import { createBrowserRouter, Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from '@/hooks/useAuth';
import AdminLayout from '@/components/layout/AdminLayout';
import LoginPage from '@/pages/LoginPage';
import DashboardPage from '@/pages/admin/DashboardPage';
import CategoriesListPage from '@/pages/admin/categories/ListPage';
import CriteriaListPage from '@/pages/admin/criteria/ListPage';
import ProductGroupsListPage from '@/pages/admin/productGroups/ListPage';
import ProductGroupEditPage from '@/pages/admin/productGroups/EditPage';
import ProductGroupVariantsPage from '@/pages/admin/productGroups/VariantsPage';
import VariantEditPage from '@/pages/admin/variants/EditPage';
import AdminUsersListPage from '@/pages/admin/users/ListPage';
import ContactsPage from '@/pages/admin/contacts/ListPage';
import HomeSettingsPage from '@/pages/admin/home/SettingsPage';

function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/', element: <Navigate to="/admin" replace /> },
  {
    path: '/admin',
    element: (
      <RequireAuth>
        <AdminLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'categories', element: <CategoriesListPage /> },
      { path: 'criteria', element: <CriteriaListPage /> },
      { path: 'product-groups', element: <ProductGroupsListPage /> },
      { path: 'product-groups/:id', element: <ProductGroupEditPage /> },
      { path: 'product-groups/:id/variants', element: <ProductGroupVariantsPage /> },
      { path: 'product-groups/:id/variants/new', element: <VariantEditPage /> },
      { path: 'product-groups/:id/variants/:variantId', element: <VariantEditPage /> },
      { path: 'home', element: <HomeSettingsPage /> },
      { path: 'contacts', element: <ContactsPage /> },
      { path: 'users', element: <AdminUsersListPage /> },
    ],
  },
  { path: '*', element: <Navigate to="/admin" replace /> },
]);
