import { apiSlice } from './apiSlice';
import type {
  AdminUser,
  CreateAdminUserRequest,
  UpdateAdminUserRequest,
} from '@/types/adminUser';

export const adminUsersApi = apiSlice.injectEndpoints({
  endpoints: (build) => ({
    getAdminUsers: build.query<AdminUser[], void>({
      query: () => ({ url: '/api/admin/users' }),
      providesTags: (result) =>
        result
          ? [
              ...result.map((u) => ({ type: 'AdminUser' as const, id: u.id })),
              { type: 'AdminUser' as const, id: 'LIST' },
            ]
          : [{ type: 'AdminUser' as const, id: 'LIST' }],
    }),
    createAdminUser: build.mutation<AdminUser, CreateAdminUserRequest>({
      query: (data) => ({ url: '/api/admin/users', method: 'POST', data }),
      invalidatesTags: [{ type: 'AdminUser', id: 'LIST' }],
    }),
    updateAdminUser: build.mutation<
      AdminUser,
      { id: string; data: UpdateAdminUserRequest }
    >({
      query: ({ id, data }) => ({ url: `/api/admin/users/${id}`, method: 'PUT', data }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: 'AdminUser', id },
        { type: 'AdminUser', id: 'LIST' },
      ],
    }),
    deleteAdminUser: build.mutation<void, string>({
      query: (id) => ({ url: `/api/admin/users/${id}`, method: 'DELETE' }),
      invalidatesTags: (_r, _e, id) => [
        { type: 'AdminUser', id },
        { type: 'AdminUser', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useGetAdminUsersQuery,
  useCreateAdminUserMutation,
  useUpdateAdminUserMutation,
  useDeleteAdminUserMutation,
} = adminUsersApi;
