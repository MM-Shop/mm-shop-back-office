import { apiSlice } from './apiSlice';
import type { CategoryTranslation, UpsertCategoryTranslationRequest } from '@/types/category';
import type { ProductGroupTranslation, UpsertProductGroupTranslationRequest } from '@/types/productGroup';
import type { CriteriaTranslation, UpsertCriteriaTranslationRequest } from '@/types/criteria';

export const translationsApi = apiSlice.injectEndpoints({
  endpoints: (build) => ({
    getCategoryTranslations: build.query<CategoryTranslation[], string>({
      query: (categoryId) => ({ url: `/api/admin/categories/${categoryId}/translations` }),
      providesTags: (_r, _e, id) => [{ type: 'CategoryTranslation' as const, id }],
    }),
    upsertCategoryTranslation: build.mutation<
      CategoryTranslation,
      { categoryId: string; locale: string; data: UpsertCategoryTranslationRequest }
    >({
      query: ({ categoryId, locale, data }) => ({
        url: `/api/admin/categories/${categoryId}/translations/${locale}`,
        method: 'PUT',
        data,
      }),
      invalidatesTags: (_r, _e, { categoryId }) => [
        { type: 'CategoryTranslation', id: categoryId },
      ],
    }),
    deleteCategoryTranslation: build.mutation<void, { categoryId: string; locale: string }>({
      query: ({ categoryId, locale }) => ({
        url: `/api/admin/categories/${categoryId}/translations/${locale}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_r, _e, { categoryId }) => [
        { type: 'CategoryTranslation', id: categoryId },
      ],
    }),

    getProductGroupTranslations: build.query<ProductGroupTranslation[], string>({
      query: (groupId) => ({ url: `/api/admin/product-groups/${groupId}/translations` }),
      providesTags: (_r, _e, id) => [{ type: 'ProductGroupTranslation' as const, id }],
    }),
    upsertProductGroupTranslation: build.mutation<
      ProductGroupTranslation,
      { groupId: string; locale: string; data: UpsertProductGroupTranslationRequest }
    >({
      query: ({ groupId, locale, data }) => ({
        url: `/api/admin/product-groups/${groupId}/translations/${locale}`,
        method: 'PUT',
        data,
      }),
      invalidatesTags: (_r, _e, { groupId }) => [
        { type: 'ProductGroupTranslation', id: groupId },
      ],
    }),
    deleteProductGroupTranslation: build.mutation<void, { groupId: string; locale: string }>({
      query: ({ groupId, locale }) => ({
        url: `/api/admin/product-groups/${groupId}/translations/${locale}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_r, _e, { groupId }) => [
        { type: 'ProductGroupTranslation', id: groupId },
      ],
    }),

    getCriteriaTranslations: build.query<CriteriaTranslation[], string>({
      query: (criteriaId) => ({ url: `/api/admin/criteria/${criteriaId}/translations` }),
      providesTags: (_r, _e, id) => [{ type: 'CriteriaTranslation' as const, id }],
    }),
    upsertCriteriaTranslation: build.mutation<
      CriteriaTranslation,
      { criteriaId: string; locale: string; data: UpsertCriteriaTranslationRequest }
    >({
      query: ({ criteriaId, locale, data }) => ({
        url: `/api/admin/criteria/${criteriaId}/translations/${locale}`,
        method: 'PUT',
        data,
      }),
      invalidatesTags: (_r, _e, { criteriaId }) => [
        { type: 'CriteriaTranslation', id: criteriaId },
      ],
    }),
    deleteCriteriaTranslation: build.mutation<void, { criteriaId: string; locale: string }>({
      query: ({ criteriaId, locale }) => ({
        url: `/api/admin/criteria/${criteriaId}/translations/${locale}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_r, _e, { criteriaId }) => [
        { type: 'CriteriaTranslation', id: criteriaId },
      ],
    }),
  }),
});

export const {
  useGetCategoryTranslationsQuery,
  useUpsertCategoryTranslationMutation,
  useDeleteCategoryTranslationMutation,
  useGetProductGroupTranslationsQuery,
  useUpsertProductGroupTranslationMutation,
  useDeleteProductGroupTranslationMutation,
  useGetCriteriaTranslationsQuery,
  useUpsertCriteriaTranslationMutation,
  useDeleteCriteriaTranslationMutation,
} = translationsApi;
