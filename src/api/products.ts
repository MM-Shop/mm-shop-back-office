import client from './client';
import type { Product, ProductWithCriteria, CreateProductRequest, UpdateProductRequest } from '@/types/product';

export const productsApi = {
  list: (groupId: string) =>
    client.get<ProductWithCriteria[]>('/api/admin/products', { params: { groupId } }).then((r) => r.data),

  create: (data: CreateProductRequest) =>
    client.post<Product>('/api/admin/products', data).then((r) => r.data),

  update: (id: string, data: UpdateProductRequest) =>
    client.put<Product>(`/api/admin/products/${id}`, data).then((r) => r.data),

  delete: (id: string) =>
    client.delete(`/api/admin/products/${id}`),
};
