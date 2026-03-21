import client from './client';
import type { CategoryTreeNode, CategoryRow, CreateCategoryRequest, UpdateCategoryRequest } from '@/types/category';

export const categoriesApi = {
  list: () =>
    client.get<CategoryTreeNode[]>('/api/admin/categories').then((r) => r.data),

  create: (data: CreateCategoryRequest) =>
    client.post<CategoryRow>('/api/admin/categories', data).then((r) => r.data),

  update: (id: string, data: UpdateCategoryRequest) =>
    client.put<CategoryRow>(`/api/admin/categories/${id}`, data).then((r) => r.data),

  delete: (id: string) =>
    client.delete(`/api/admin/categories/${id}`),
};
