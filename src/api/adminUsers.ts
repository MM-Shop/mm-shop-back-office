import client from './client';
import type { AdminUser, CreateAdminUserRequest, UpdateAdminUserRequest } from '@/types/adminUser';

export const adminUsersApi = {
  list: () =>
    client.get<AdminUser[]>('/api/admin/users').then((r) => r.data),

  get: (id: string) =>
    client.get<AdminUser>(`/api/admin/users/${id}`).then((r) => r.data),

  create: (data: CreateAdminUserRequest) =>
    client.post<AdminUser>('/api/admin/users', data).then((r) => r.data),

  update: (id: string, data: UpdateAdminUserRequest) =>
    client.put<AdminUser>(`/api/admin/users/${id}`, data).then((r) => r.data),

  delete: (id: string) =>
    client.delete(`/api/admin/users/${id}`),
};
