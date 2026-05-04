import type { BaseQueryFn } from '@reduxjs/toolkit/query';
import axios, { type AxiosRequestConfig } from 'axios';
import client from '@/api/client';

export interface AxiosBaseQueryArgs {
  url: string;
  method?: AxiosRequestConfig['method'];
  data?: unknown;
  params?: AxiosRequestConfig['params'];
  headers?: AxiosRequestConfig['headers'];
}

export interface AxiosBaseQueryError {
  status?: number;
  data?: unknown;
  message: string;
}

export const axiosBaseQuery =
  (): BaseQueryFn<AxiosBaseQueryArgs, unknown, AxiosBaseQueryError> =>
  async ({ url, method = 'GET', data, params, headers }) => {
    try {
      const res = await client({ url, method, data, params, headers });
      return { data: res.data };
    } catch (e) {
      if (axios.isAxiosError(e)) {
        return {
          error: {
            status: e.response?.status,
            data: e.response?.data,
            message: e.message,
          },
        };
      }
      return { error: { message: e instanceof Error ? e.message : 'Unknown error' } };
    }
  };
