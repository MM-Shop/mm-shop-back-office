import { apiSlice } from './apiSlice';
import type {
  Product,
  ProductWithCriteria,
  CreateProductRequest,
  UpdateProductRequest,
} from '@/types/product';

const productListTag = (groupId: string) => ({
  type: 'Product' as const,
  id: `LIST-${groupId}`,
});

export const productsApi = apiSlice.injectEndpoints({
  endpoints: (build) => ({
    getProducts: build.query<ProductWithCriteria[], string>({
      query: (groupId) => ({ url: '/api/admin/products', params: { groupId } }),
      providesTags: (result, _e, groupId) =>
        result
          ? [
              ...result.map((p) => ({ type: 'Product' as const, id: p.id })),
              productListTag(groupId),
            ]
          : [productListTag(groupId)],
    }),
    createProduct: build.mutation<
      Product,
      { groupId: string; data: CreateProductRequest }
    >({
      query: ({ data }) => ({ url: '/api/admin/products', method: 'POST', data }),
      invalidatesTags: (_r, _e, { groupId }) => [
        productListTag(groupId),
        { type: 'ProductGroup', id: groupId },
      ],
    }),
    updateProduct: build.mutation<
      Product,
      { groupId: string; id: string; data: UpdateProductRequest }
    >({
      query: ({ id, data }) => ({
        url: `/api/admin/products/${id}`,
        method: 'PUT',
        data,
      }),
      invalidatesTags: (_r, _e, { groupId, id }) => [
        { type: 'Product', id },
        productListTag(groupId),
        { type: 'ProductGroup', id: groupId },
      ],
    }),
    deleteProduct: build.mutation<void, { groupId: string; id: string }>({
      query: ({ id }) => ({ url: `/api/admin/products/${id}`, method: 'DELETE' }),
      invalidatesTags: (_r, _e, { groupId, id }) => [
        { type: 'Product', id },
        productListTag(groupId),
        { type: 'ProductGroup', id: groupId },
      ],
    }),
  }),
});

export const {
  useGetProductsQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
} = productsApi;
