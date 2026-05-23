import { apiSlice } from './apiSlice';
import type {
  CategoryTreeNode,
  CategoryRow,
  CreateCategoryRequest,
  UpdateCategoryRequest,
} from '@/types/category';

function flattenIds(nodes: CategoryTreeNode[]): string[] {
  const out: string[] = [];
  const walk = (xs: CategoryTreeNode[]) => {
    for (const n of xs) {
      out.push(n.id);
      walk(n.children);
    }
  };
  walk(nodes);
  return out;
}

export const categoriesApi = apiSlice.injectEndpoints({
  endpoints: (build) => ({
    getCategories: build.query<CategoryTreeNode[], void>({
      query: () => ({ url: '/api/admin/categories' }),
      providesTags: (result) =>
        result
          ? [
              ...flattenIds(result).map((id) => ({ type: 'Category' as const, id })),
              { type: 'Category' as const, id: 'LIST' },
            ]
          : [{ type: 'Category' as const, id: 'LIST' }],
    }),
    createCategory: build.mutation<CategoryRow, CreateCategoryRequest>({
      query: (data) => ({ url: '/api/admin/categories', method: 'POST', data }),
      invalidatesTags: [{ type: 'Category', id: 'LIST' }],
    }),
    updateCategory: build.mutation<CategoryRow, { id: string; data: UpdateCategoryRequest }>({
      query: ({ id, data }) => ({ url: `/api/admin/categories/${id}`, method: 'PUT', data }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: 'Category', id },
        { type: 'Category', id: 'LIST' },
      ],
    }),
    deleteCategory: build.mutation<void, string>({
      query: (id) => ({ url: `/api/admin/categories/${id}`, method: 'DELETE' }),
      invalidatesTags: (_r, _e, id) => [
        { type: 'Category', id },
        { type: 'Category', id: 'LIST' },
      ],
    }),
    uploadCategoryImage: build.mutation<CategoryRow, { id: string; file: File }>({
      query: ({ id, file }) => {
        const data = new FormData();
        data.append('file', file);
        return { url: `/api/admin/categories/${id}/image`, method: 'POST', data };
      },
      invalidatesTags: (_r, _e, { id }) => [
        { type: 'Category', id },
        { type: 'Category', id: 'LIST' },
      ],
    }),
    deleteCategoryImage: build.mutation<void, string>({
      query: (id) => ({ url: `/api/admin/categories/${id}/image`, method: 'DELETE' }),
      invalidatesTags: (_r, _e, id) => [
        { type: 'Category', id },
        { type: 'Category', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useUploadCategoryImageMutation,
  useDeleteCategoryImageMutation,
} = categoriesApi;
