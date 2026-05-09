import { apiSlice } from './apiSlice';

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  alt: string | null;
  sort_order: number;
  created_at: string;
}

// Invalidating both ProductImages and ProductGroup ensures the EditPage cover and
// the variants tables (which embed images now) refresh after upload/delete/reorder.
function invalidateAll(productId: string, groupId?: string) {
  const tags: { type: 'ProductImages' | 'ProductGroup' | 'Product'; id: string }[] = [
    { type: 'ProductImages', id: productId },
    { type: 'Product', id: productId },
    // Refresh the Products list (cover thumbnails) on every image change.
    { type: 'ProductGroup', id: 'LIST' },
  ];
  if (groupId) {
    tags.push({ type: 'ProductGroup', id: groupId });
    tags.push({ type: 'Product', id: `LIST-${groupId}` });
  }
  return tags;
}

export const productImagesApi = apiSlice.injectEndpoints({
  endpoints: (build) => ({
    listProductImages: build.query<ProductImage[], string>({
      query: (productId) => ({ url: `/api/admin/products/${productId}/images` }),
      providesTags: (_r, _e, productId) => [{ type: 'ProductImages', id: productId }],
    }),
    uploadProductImages: build.mutation<
      ProductImage[],
      { productId: string; groupId?: string; files: File[] }
    >({
      query: ({ productId, files }) => {
        const data = new FormData();
        for (const f of files) data.append('files', f);
        return {
          url: `/api/admin/products/${productId}/images`,
          method: 'POST',
          data,
        };
      },
      invalidatesTags: (_r, _e, { productId, groupId }) => invalidateAll(productId, groupId),
    }),
    deleteProductImage: build.mutation<
      void,
      { productId: string; groupId?: string; imageId: string }
    >({
      query: ({ imageId }) => ({
        url: `/api/admin/products/images/${imageId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_r, _e, { productId, groupId }) => invalidateAll(productId, groupId),
    }),
    reorderProductImages: build.mutation<
      ProductImage[],
      { productId: string; groupId?: string; ids: string[] }
    >({
      query: ({ productId, ids }) => ({
        url: `/api/admin/products/${productId}/images/order`,
        method: 'PUT',
        data: { ids },
      }),
      invalidatesTags: (_r, _e, { productId, groupId }) => invalidateAll(productId, groupId),
    }),
  }),
});

export const {
  useListProductImagesQuery,
  useUploadProductImagesMutation,
  useDeleteProductImageMutation,
  useReorderProductImagesMutation,
} = productImagesApi;
