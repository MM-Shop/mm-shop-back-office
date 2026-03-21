import client from './client';
import type {
  ProductGroup,
  ProductGroupDetail,
  CreateProductGroupRequest,
  UpdateProductGroupRequest,
  UpdateGroupCriteriaRequest,
} from '@/types/productGroup';

export const productGroupsApi = {
  list: () =>
    client.get<ProductGroup[]>('/api/admin/product-groups').then((r) => r.data),

  get: (id: string) =>
    client.get<ProductGroupDetail>(`/api/admin/product-groups/${id}`).then((r) => r.data),

  create: (data: CreateProductGroupRequest) =>
    client.post<ProductGroup>('/api/admin/product-groups', data).then((r) => r.data),

  update: (id: string, data: UpdateProductGroupRequest) =>
    client.put<ProductGroup>(`/api/admin/product-groups/${id}`, data).then((r) => r.data),

  delete: (id: string) =>
    client.delete(`/api/admin/product-groups/${id}`),

  updateCriteria: (id: string, data: UpdateGroupCriteriaRequest) =>
    client.put(`/api/admin/product-groups/${id}/criteria`, data).then((r) => r.data),
};
