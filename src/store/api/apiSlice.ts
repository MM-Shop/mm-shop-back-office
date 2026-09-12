import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from './axiosBaseQuery';

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: axiosBaseQuery(),
  tagTypes: ['Product', 'Category', 'Criteria', 'ProductGroup', 'AdminUser', 'ProductImages', 'CategoryTranslation', 'ProductGroupTranslation', 'CriteriaTranslation', 'Contact', 'HomeSettings'],
  endpoints: () => ({}),
});
