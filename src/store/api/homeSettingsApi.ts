import { apiSlice } from './apiSlice';
import type { HomeSettings } from '@/types/homeSettings';

const TAG = { type: 'HomeSettings' as const, id: 'SINGLETON' };

export const homeSettingsApi = apiSlice.injectEndpoints({
  endpoints: (build) => ({
    getHomeSettings: build.query<HomeSettings, void>({
      query: () => ({ url: '/api/admin/home-settings' }),
      providesTags: [TAG],
    }),
    uploadHeroImage: build.mutation<HomeSettings, File>({
      query: (file) => {
        const data = new FormData();
        data.append('file', file);
        return { url: '/api/admin/home-settings/hero-image', method: 'POST', data };
      },
      invalidatesTags: [TAG],
    }),
    deleteHeroImage: build.mutation<void, void>({
      query: () => ({ url: '/api/admin/home-settings/hero-image', method: 'DELETE' }),
      invalidatesTags: [TAG],
    }),
  }),
});

export const {
  useGetHomeSettingsQuery,
  useUploadHeroImageMutation,
  useDeleteHeroImageMutation,
} = homeSettingsApi;
