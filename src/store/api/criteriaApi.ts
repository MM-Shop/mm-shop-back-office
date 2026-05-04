import { apiSlice } from './apiSlice';
import type {
  CriteriaDefinition,
  CreateCriteriaRequest,
  UpdateCriteriaRequest,
} from '@/types/criteria';

export const criteriaApi = apiSlice.injectEndpoints({
  endpoints: (build) => ({
    getCriteria: build.query<CriteriaDefinition[], void>({
      query: () => ({ url: '/api/admin/criteria' }),
      providesTags: (result) =>
        result
          ? [
              ...result.map((c) => ({ type: 'Criteria' as const, id: c.id })),
              { type: 'Criteria' as const, id: 'LIST' },
            ]
          : [{ type: 'Criteria' as const, id: 'LIST' }],
    }),
    createCriteria: build.mutation<CriteriaDefinition, CreateCriteriaRequest>({
      query: (data) => ({ url: '/api/admin/criteria', method: 'POST', data }),
      invalidatesTags: [{ type: 'Criteria', id: 'LIST' }],
    }),
    updateCriteria: build.mutation<
      CriteriaDefinition,
      { id: string; data: UpdateCriteriaRequest }
    >({
      query: ({ id, data }) => ({ url: `/api/admin/criteria/${id}`, method: 'PUT', data }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: 'Criteria', id },
        { type: 'Criteria', id: 'LIST' },
      ],
    }),
    deleteCriteria: build.mutation<void, string>({
      query: (id) => ({ url: `/api/admin/criteria/${id}`, method: 'DELETE' }),
      invalidatesTags: (_r, _e, id) => [
        { type: 'Criteria', id },
        { type: 'Criteria', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useGetCriteriaQuery,
  useCreateCriteriaMutation,
  useUpdateCriteriaMutation,
  useDeleteCriteriaMutation,
} = criteriaApi;
