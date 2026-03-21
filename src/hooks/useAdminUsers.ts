import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { message } from 'antd';
import { adminUsersApi } from '@/api/adminUsers';
import type { CreateAdminUserRequest, UpdateAdminUserRequest } from '@/types/adminUser';

export function useAdminUsers() {
  return useQuery({
    queryKey: ['admin-users'],
    queryFn: adminUsersApi.list,
  });
}

export function useCreateAdminUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateAdminUserRequest) => adminUsersApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-users'] });
      message.success('User created');
    },
    onError: () => message.error('Failed to create user'),
  });
}

export function useUpdateAdminUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateAdminUserRequest }) =>
      adminUsersApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-users'] });
      message.success('User updated');
    },
    onError: () => message.error('Failed to update user'),
  });
}

export function useDeleteAdminUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminUsersApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-users'] });
      message.success('User deleted');
    },
    onError: () => message.error('Failed to delete user'),
  });
}
