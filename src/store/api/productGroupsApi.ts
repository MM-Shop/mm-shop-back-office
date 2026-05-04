import { apiSlice } from './apiSlice';
import type {
  ProductGroup,
  ProductGroupDetail,
  CreateProductGroupRequest,
  UpdateProductGroupRequest,
  UpdateGroupCriteriaRequest,
} from '@/types/productGroup';

export const productGroupsApi = apiSlice.injectEndpoints({
  endpoints: (build) => ({
    getProductGroups: build.query<ProductGroup[], void>({
      query: () => ({ url: '/api/admin/product-groups' }),
      providesTags: (result) =>
        result
          ? [
              ...result.map((g) => ({ type: 'ProductGroup' as const, id: g.id })),
              { type: 'ProductGroup' as const, id: 'LIST' },
            ]
          : [{ type: 'ProductGroup' as const, id: 'LIST' }],
    }),
    getProductGroup: build.query<ProductGroupDetail, string>({
      query: (id) => ({ url: `/api/admin/product-groups/${id}` }),
      providesTags: (_r, _e, id) => [{ type: 'ProductGroup', id }],
    }),
    createProductGroup: build.mutation<ProductGroup, CreateProductGroupRequest>({
      query: (data) => ({ url: '/api/admin/product-groups', method: 'POST', data }),
      invalidatesTags: [{ type: 'ProductGroup', id: 'LIST' }],
    }),
    updateProductGroup: build.mutation<
      ProductGroup,
      { id: string; data: UpdateProductGroupRequest }
    >({
      query: ({ id, data }) => ({
        url: `/api/admin/product-groups/${id}`,
        method: 'PUT',
        data,
      }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: 'ProductGroup', id },
        { type: 'ProductGroup', id: 'LIST' },
      ],
    }),
    deleteProductGroup: build.mutation<void, string>({
      query: (id) => ({ url: `/api/admin/product-groups/${id}`, method: 'DELETE' }),
      invalidatesTags: (_r, _e, id) => [
        { type: 'ProductGroup', id },
        { type: 'ProductGroup', id: 'LIST' },
      ],
    }),
    updateGroupCriteria: build.mutation<
      unknown,
      { groupId: string; data: UpdateGroupCriteriaRequest }
    >({
      query: ({ groupId, data }) => ({
        url: `/api/admin/product-groups/${groupId}/criteria`,
        method: 'PUT',
        data,
      }),
      invalidatesTags: (_r, _e, { groupId }) => [{ type: 'ProductGroup', id: groupId }],
    }),
  }),
});

export const {
  useGetProductGroupsQuery,
  useGetProductGroupQuery,
  useCreateProductGroupMutation,
  useUpdateProductGroupMutation,
  useDeleteProductGroupMutation,
  useUpdateGroupCriteriaMutation,
} = productGroupsApi;
